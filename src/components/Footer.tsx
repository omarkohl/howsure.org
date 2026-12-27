import type { ReactNode } from 'react'
import { t } from '../i18n'
import Trans from '../i18n/Trans'
import LanguageChooser from '../LanguageChooser'

interface FooterProps {
  children?: ReactNode
  commitDate?: string
  commitHash?: string
  repoUrl?: string
}

export default function Footer({ children, commitDate, commitHash, repoUrl }: FooterProps) {
  const hasVersion =
    commitDate && commitDate !== 'unknown' && commitHash && commitHash !== 'unknown'
  const hasRepoUrl = repoUrl && repoUrl.trim() !== ''

  return (
    <footer className="border-t border-gray-200 bg-white py-6">
      <div className="mx-auto max-w-6xl space-y-4 px-4 text-sm text-gray-600 sm:px-6 lg:px-8">
        {children}
        <LanguageChooser />
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs">
          {hasVersion && (
            <span>
              {t('Version')}:{' '}
              {hasRepoUrl ? (
                <Outside href={`${repoUrl}/commit/${commitHash}`}>
                  {commitDate} ({commitHash})
                </Outside>
              ) : (
                <span>
                  {commitDate} ({commitHash})
                </span>
              )}
            </span>
          )}
          {hasRepoUrl && <Outside href={`${repoUrl}/issues`}>{t('Report a bug')}</Outside>}
          <span>
            <Trans
              text="Icon by {author}"
              author={
                <Outside href="https://www.freepik.com/icon/handshake_1006657">Freepik</Outside>
              }
            />
          </span>
        </div>
      </div>
    </footer>
  )
}

function Outside({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="underline hover:text-gray-900"
    >
      {children}
    </a>
  )
}
