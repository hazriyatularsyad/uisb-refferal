// App: routes. "/" landing + form, "/login" admin sign-in, "/admin/*" dashboard (needs a session).
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { Toaster } from '@/components/ui/sonner'
import Landing from '@/pages/Landing'
import Login from '@/pages/Login'
import AdminLayout from '@/pages/admin/Layout'
import Ringkasan from '@/pages/admin/Ringkasan'
import Referral from '@/pages/admin/Referral'
import CalonMaba from '@/pages/admin/CalonMaba'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="ringkasan" replace />} />
          <Route path="ringkasan" element={<Ringkasan />} />
          <Route path="referral" element={<Referral />} />
          <Route path="calon-maba" element={<CalonMaba />} />
        </Route>
      </Routes>
      <Toaster richColors position="top-center" />
    </BrowserRouter>
  )
}
