import type { Metadata } from 'next'
import './globals.css'
import Header from '@/components/Header'

export const metadata: Metadata = {
  title: '학과 방명록 서비스',
  description: '우리 학과만의 소중한 기록을 남겨보세요.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body>
        <Header />
        <main>{children}</main>
        <footer className="footer">
          <div className="container">
            <p>&copy; 2026 학과 방명록 서비스. All rights reserved.</p>
          </div>
        </footer>
      </body>
    </html>
  )
}
