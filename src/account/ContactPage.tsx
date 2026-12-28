import Trans from '../i18n/Trans'
import { t } from '../i18n'
import { Button, ErrorText, Page } from '../ui'
import { useLoad } from './useLoad'

/** Who runs the site, as they have set it up on the server */
export default function ContactPage() {
  const { data, error, retry } = useLoad('/contact', undefined)
  return (
    <Page title={t('Contact')}>
      <div className="mt-6 space-y-3 text-gray-700">
        {error ? (
          <>
            <ErrorText>{error}</ErrorText>
            <Button onClick={retry}>{t('Try again')}</Button>
          </>
        ) : !data ? (
          <p>{t('Loading…')}</p>
        ) : !data.contact ? (
          <p>{t('Whoever runs this site does not say who they are.')}</p>
        ) : (
          <>
            <p>
              <Trans
                text="This site is run by {name}."
                name={<strong className="text-gray-900">{data.contact.name}</strong>}
              />
            </p>
            <p>
              <Trans
                text="Write to {email} if you have a question, cannot log in any more, or something is wrong."
                email={
                  <a href={`mailto:${data.contact.email}`} className="text-blue-700 underline">
                    {data.contact.email}
                  </a>
                }
              />
            </p>
          </>
        )}
      </div>
    </Page>
  )
}
