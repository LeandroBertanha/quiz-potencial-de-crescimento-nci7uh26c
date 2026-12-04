import { BrowserRouter, Route, Routes } from 'react-router-dom'

import Layout from '@/components/Layout'
import { PresenterAuthGate } from '@/components/PresenterAuthGate'
import Index from '@/pages/Index'
import NotFound from '@/pages/NotFound'
import Presenter from '@/pages/Presenter'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Index />} />
          <Route
            path="/apresentador"
            element={
              <PresenterAuthGate>
                <Presenter />
              </PresenterAuthGate>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
