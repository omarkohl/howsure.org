package push

import (
	"bytes"
	"context"
	"crypto/aes"
	"crypto/cipher"
	"crypto/ecdh"
	"crypto/ecdsa"
	"crypto/elliptic"
	"crypto/hkdf"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/binary"
	"encoding/json"
	"errors"
	"fmt"
	"net"
	"net/http"
	"net/netip"
	"net/url"
	"slices"
	"syscall"
	"time"
)

// Web Push: RFC 8030, the encryption of RFC 8291, and the signature of the server of RFC 8292.

var base64url = base64.RawURLEncoding

// Subscription is what a browser gives out, with which the server can send to it.
type Subscription struct {
	Endpoint string
	P256dh   []byte // its public key
	Auth     []byte // a secret
}

// ErrGone: the push service does not know the subscription any more.
var ErrGone = errors.New("the subscription is over")

// NewKey makes the key with which the server signs what it sends. Browsers subscribe to its public part.
func NewKey() (*ecdh.PrivateKey, error) { return ecdh.P256().GenerateKey(rand.Reader) }

// encrypt makes the body of a message: one record of "aes128gcm" (RFC 8188).
func encrypt(plain, public, auth []byte, own *ecdh.PrivateKey, salt []byte) ([]byte, error) {
	receiver, err := ecdh.P256().NewPublicKey(public)
	if err != nil {
		return nil, fmt.Errorf("key of the browser: %w", err)
	}
	shared, err := own.ECDH(receiver)
	if err != nil {
		return nil, err
	}
	sender := own.PublicKey().Bytes()
	info := slices.Concat([]byte("WebPush: info\x00"), public, sender)
	secret, err := hkdf.Key(sha256.New, shared, auth, string(info), 32)
	if err != nil {
		return nil, err
	}
	key, err := hkdf.Key(sha256.New, secret, salt, "Content-Encoding: aes128gcm\x00", 16)
	if err != nil {
		return nil, err
	}
	nonce, err := hkdf.Key(sha256.New, secret, salt, "Content-Encoding: nonce\x00", 12)
	if err != nil {
		return nil, err
	}
	block, err := aes.NewCipher(key)
	if err != nil {
		return nil, err
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return nil, err
	}
	const recordSize = 4096
	header := binary.BigEndian.AppendUint32(slices.Clone(salt), recordSize)
	header = append(append(header, byte(len(sender))), sender...)
	// 2 marks the last record
	return gcm.Seal(header, nonce, append(slices.Clone(plain), 2), nil), nil
}

// authorization is the header that says who sends, for the push service of an endpoint.
func authorization(key *ecdh.PrivateKey, endpoint, subject string, now time.Time) (string, error) {
	address, err := url.Parse(endpoint)
	if err != nil {
		return "", err
	}
	claims, err := json.Marshal(map[string]any{
		"aud": address.Scheme + "://" + address.Host,
		"exp": now.Add(12 * time.Hour).Unix(),
		"sub": subject,
	})
	if err != nil {
		return "", err
	}
	token := base64url.EncodeToString([]byte(`{"typ":"JWT","alg":"ES256"}`)) + "." + base64url.EncodeToString(claims)
	signer, err := ecdsa.ParseRawPrivateKey(elliptic.P256(), key.Bytes())
	if err != nil {
		return "", err
	}
	digest := sha256.Sum256([]byte(token))
	r, s, err := ecdsa.Sign(rand.Reader, signer, digest[:])
	if err != nil {
		return "", err
	}
	signature := make([]byte, 64)
	r.FillBytes(signature[:32])
	s.FillBytes(signature[32:])
	return "vapid t=" + token + "." + base64url.EncodeToString(signature) +
		", k=" + base64url.EncodeToString(key.PublicKey().Bytes()), nil
}

// Ranges that the standard library counts as public, but that lead into a network of one's own.
var alsoPrivate = []netip.Prefix{
	netip.MustParsePrefix("100.64.0.0/10"), // of providers, also of VPNs
	netip.MustParsePrefix("0.0.0.0/8"),
	netip.MustParsePrefix("64:ff9b::/96"), // stands for an IPv4 address
	netip.MustParsePrefix("64:ff9b:1::/48"),
	netip.MustParsePrefix("2002::/16"), // too
}

func isPublic(address netip.Addr) bool {
	address = address.Unmap()
	return address.IsGlobalUnicast() && !address.IsPrivate() &&
		!slices.ContainsFunc(alsoPrivate, func(p netip.Prefix) bool { return p.Contains(address) })
}

// pushClient sends to addresses that users have given: only to public ones, and it follows nobody elsewhere. It checks
// the address that it connects to, so a name cannot resolve to something else in between.
var pushClient = &http.Client{
	Timeout:       10 * time.Second,
	CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse },
	Transport: &http.Transport{
		ForceAttemptHTTP2: true,
		IdleConnTimeout:   time.Minute,
		DialContext: (&net.Dialer{Control: func(_, address string, _ syscall.RawConn) error {
			to, err := netip.ParseAddrPort(address)
			if err != nil || !isPublic(to.Addr()) {
				return errors.New("not a public address")
			}
			return nil
		}}).DialContext,
	},
}

// send gives one message to the push service of the browser, which passes it on.
func send(ctx context.Context, to Subscription, message []byte, key *ecdh.PrivateKey, subject string) error {
	own, err := NewKey() // a new one for each message
	if err != nil {
		return err
	}
	salt := make([]byte, 16)
	_, _ = rand.Read(salt) // it cannot fail
	body, err := encrypt(message, to.P256dh, to.Auth, own, salt)
	if err != nil {
		return err
	}
	signature, err := authorization(key, to.Endpoint, subject, time.Now())
	if err != nil {
		return err
	}
	request, err := http.NewRequestWithContext(ctx, http.MethodPost, to.Endpoint, bytes.NewReader(body))
	if err != nil {
		return err
	}
	request.Header.Set("Authorization", signature)
	request.Header.Set("Content-Encoding", "aes128gcm")
	request.Header.Set("Content-Type", "application/octet-stream")
	request.Header.Set("TTL", "86400") // a day: later, it is no news
	response, err := pushClient.Do(request)
	if err != nil {
		// The error would have the endpoint, which is a secret of the browser
		var at *url.Error
		if errors.As(err, &at) {
			err = at.Err
		}
		return fmt.Errorf("push service: %w", err)
	}
	_ = response.Body.Close()
	switch {
	case response.StatusCode == http.StatusNotFound || response.StatusCode == http.StatusGone:
		return ErrGone
	case response.StatusCode >= 300:
		return fmt.Errorf("push service: status %d", response.StatusCode)
	}
	return nil
}
