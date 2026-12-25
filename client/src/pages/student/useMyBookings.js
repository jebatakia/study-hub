import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import * as bookingApi from '../../api/booking.api';
import { errorMessage } from '../../api/axios';

/** Loads the student's bookings and exposes cancel / check-in / check-out actions */
export default function useMyBookings() {
  const [data, setData] = useState({ upcoming: [], history: [] });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    try {
      setData(await bookingApi.myBookings());
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 60000); // keep check-in windows and auto statuses fresh
    return () => clearInterval(t);
  }, [load]);

  const run = async (fn, b, msg) => {
    setBusyId(b.booking_id);
    try {
      await fn(b.booking_id);
      toast.success(msg);
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return {
    ...data,
    loading,
    busyId,
    reload: load,
    cancel: (b) => run(bookingApi.cancelBooking, b, 'Booking cancelled'),
    checkIn: (b) => run(bookingApi.checkIn, b, 'Checked in. Enjoy your study session!'),
    checkOut: (b) => run(bookingApi.checkOut, b, 'Checked out. See you next time!'),
  };
}
