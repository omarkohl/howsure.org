package main

import (
	"context"
	"errors"
	"log/slog"
	"time"
)

type job struct {
	name string
	run  func(context.Context) error
}

// withTwoReadings makes a job of a clean-up. The clock of a server can be wrong for a moment, for example
// after a start; nobody may be logged out by that. So the clean-up gets the present time and that of its last
// run, in their order, and the first run does nothing.
func withTwoReadings(now func() time.Time, cleanUp func(ctx context.Context, earlier, later time.Time) error) func(context.Context) error {
	var last time.Time
	return func(ctx context.Context) error {
		earlier, later := last, now().Round(0) // without the reading of a clock that only goes on
		last = later
		if earlier.IsZero() {
			return nil
		}
		if later.Before(earlier) {
			earlier, later = later, earlier
		}
		return cleanUp(ctx, earlier, later)
	}
}

// everyHour runs the jobs now and then once an hour, until ctx ends.
func everyHour(ctx context.Context, jobs []job) {
	clock := time.NewTicker(time.Hour)
	defer clock.Stop()
	for {
		for _, j := range jobs {
			// A stop ends the jobs, but a mail that did not go out for it is worth a line
			if err := j.run(ctx); err != nil && (ctx.Err() == nil || !errors.Is(err, context.Canceled)) {
				slog.Error("hourly job failed", "job", j.name, "error", err)
			}
		}
		select {
		case <-ctx.Done():
			return
		case <-clock.C:
		}
	}
}
