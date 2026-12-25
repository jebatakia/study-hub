import { Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout';
import ProtectedRoute, { GuestRoute } from './components/layout/ProtectedRoute';
import Home from './pages/Home';
import SpaceDetails from './pages/SpaceDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';
import StudentDashboard from './pages/student/Dashboard';
import BookingHistory from './pages/student/BookingHistory';
import BookingConfirmation from './pages/student/BookingConfirmation';
import ProviderDashboard from './pages/provider/Dashboard';
import MySpaces from './pages/provider/MySpaces';
import SpaceForm from './pages/provider/SpaceForm';
import SeatEditor from './pages/provider/SeatEditor';
import AdminPanel from './pages/admin/AdminPanel';

export default function App() {
  return (
    <Routes>
      {/* Guest-only pages have their own full-screen layout */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/spaces/:id" element={<SpaceDetails />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<Profile />} />
        </Route>

        <Route element={<ProtectedRoute roles={['student']} />}>
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/history" element={<BookingHistory />} />
          <Route path="/bookings/:id/confirmation" element={<BookingConfirmation />} />
        </Route>

        <Route element={<ProtectedRoute roles={['provider']} />}>
          <Route path="/provider/dashboard" element={<ProviderDashboard />} />
          <Route path="/provider/spaces" element={<MySpaces />} />
          <Route path="/provider/spaces/new" element={<SpaceForm />} />
          <Route path="/provider/spaces/:id/edit" element={<SpaceForm />} />
          <Route path="/provider/spaces/:id/seats" element={<SeatEditor />} />
        </Route>

        <Route element={<ProtectedRoute roles={['admin']} />}>
          <Route path="/admin" element={<AdminPanel />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
