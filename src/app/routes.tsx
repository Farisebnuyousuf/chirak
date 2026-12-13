import { createBrowserRouter } from 'react-router-dom'
import { LandingPage } from '@/pages/LandingPage'
import { Layout } from '@/app/Layout'
import { ProfileWizard } from '@/features/profile/ProfileWizard'
import { ResultsPage } from '@/features/schemes/ResultsPage'
import { DetailPage } from '@/features/schemes/DetailPage'
import { TrackerPage } from '@/features/tracker/TrackerPage'
import { AboutPage } from '@/pages/AboutPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

export const router = createBrowserRouter(
  [
    {
      path: '/',
      Component: Layout,
      children: [
        { index: true, Component: LandingPage },
        { path: 'profile', Component: ProfileWizard },
        { path: 'schemes', Component: ResultsPage },
        { path: 'schemes/:id', Component: DetailPage },
        { path: 'tracker', Component: TrackerPage },
        { path: 'about', Component: AboutPage },
        { path: '*', Component: NotFoundPage },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL.replace(/\/$/, '') }
)
