import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { CalendarIcon, Loader2, CreditCard, Check } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface Hotel {
  name: string;
  location: string;
  image_url: string;
}

interface Room {
  room_number: string;
  room_type: string;
  price_per_night: number;
}

export default function Booking() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [room, setRoom] = useState<Room | null>(null);
  const [checkIn, setCheckIn] = useState<Date>();
  const [checkOut, setCheckOut] = useState<Date>();
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [paymentComplete, setPaymentComplete] = useState(false);

  const hotelId = searchParams.get('hotelId');
  const roomId = searchParams.get('roomId');

  useEffect(() => {
    if (!user) {
      toast.error('Please sign in to make a booking');
      navigate('/auth');
      return;
    }
    if (hotelId && roomId) {
      fetchBookingDetails();
    }
  }, [hotelId, roomId, user]);

  const fetchBookingDetails = async () => {
    try {
      const [hotelResponse, roomResponse] = await Promise.all([
        supabase.from('hotels').select('name, location, image_url').eq('id', hotelId).single(),
        supabase.from('rooms').select('room_number, room_type, price_per_night').eq('id', roomId).single(),
      ]);

      if (hotelResponse.error) throw hotelResponse.error;
      if (roomResponse.error) throw roomResponse.error;

      setHotel(hotelResponse.data);
      setRoom(roomResponse.data);
    } catch (error) {
      console.error('Error fetching booking details:', error);
      toast.error('Failed to load booking details');
    } finally {
      setLoading(false);
    }
  };

  const calculateTotalPrice = () => {
    if (!checkIn || !checkOut || !room) return 0;
    const days = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    return days * room.price_per_night;
  };

  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0;
    return Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
  };

  const handleProceedToPayment = () => {
    if (!checkIn || !checkOut) {
      toast.error('Please select check-in and check-out dates');
      return;
    }
    if (checkOut <= checkIn) {
      toast.error('Check-out date must be after check-in date');
      return;
    }
    setShowPayment(true);
  };

  const handlePayment = async () => {
    setPaymentProcessing(true);
    
    // Simulate payment processing
    setTimeout(async () => {
      setPaymentComplete(true);
      setPaymentProcessing(false);
      
      // Wait a moment to show success, then create booking
      setTimeout(async () => {
        await createBooking();
      }, 1000);
    }, 2000);
  };

  const createBooking = async () => {
    if (!user || !checkIn || !checkOut) return;

    setBooking(true);
    try {
      // Check room availability
      const { data: availabilityData } = await supabase
        .rpc('check_room_availability', {
          p_room_id: roomId,
          p_check_in: format(checkIn, 'yyyy-MM-dd'),
          p_check_out: format(checkOut, 'yyyy-MM-dd'),
        });

      if (!availabilityData) {
        toast.error('Sorry, this room is not available for the selected dates');
        setShowPayment(false);
        setPaymentComplete(false);
        return;
      }

      const { error } = await supabase.from('bookings').insert({
        user_id: user.id,
        hotel_id: hotelId,
        room_id: roomId,
        check_in_date: format(checkIn, 'yyyy-MM-dd'),
        check_out_date: format(checkOut, 'yyyy-MM-dd'),
        total_price: calculateTotalPrice(),
        payment_status: 'completed',
      });

      if (error) throw error;

      toast.success('Booking confirmed successfully!');
      navigate('/my-bookings');
    } catch (error) {
      console.error('Error creating booking:', error);
      toast.error('Failed to create booking');
      setShowPayment(false);
      setPaymentComplete(false);
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!hotel || !room) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-12 text-center">
          <p className="text-muted-foreground">Booking details not found</p>
          <Button onClick={() => navigate('/hotels')} className="mt-4">
            Back to Hotels
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container py-8">
        <h1 className="mb-8 text-4xl font-bold">Complete Your Booking</h1>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            {!showPayment ? (
              <Card>
                <CardHeader>
                  <CardTitle>Select Dates</CardTitle>
                  <CardDescription>Choose your check-in and check-out dates</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Check-in Date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              'w-full justify-start text-left font-normal',
                              !checkIn && 'text-muted-foreground'
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {checkIn ? format(checkIn, 'PPP') : 'Pick a date'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={checkIn}
                            onSelect={setCheckIn}
                            disabled={(date) => date < new Date()}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="space-y-2">
                      <Label>Check-out Date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              'w-full justify-start text-left font-normal',
                              !checkOut && 'text-muted-foreground'
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {checkOut ? format(checkOut, 'PPP') : 'Pick a date'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={checkOut}
                            onSelect={setCheckOut}
                            disabled={(date) => date <= (checkIn || new Date())}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>

                  <Button
                    onClick={handleProceedToPayment}
                    size="lg"
                    className="w-full"
                    disabled={!checkIn || !checkOut}
                  >
                    Proceed to Payment
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Payment Simulation
                  </CardTitle>
                  <CardDescription>Mock payment for demonstration purposes</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {!paymentComplete ? (
                    <>
                      <div className="rounded-lg border bg-muted/50 p-6 text-center">
                        <p className="mb-4 text-sm text-muted-foreground">
                          This is a simulated payment. No actual charges will be made.
                        </p>
                        <div className="mb-4">
                          <p className="text-2xl font-bold text-primary">
                            ${calculateTotalPrice().toFixed(2)}
                          </p>
                          <p className="text-sm text-muted-foreground">Total Amount</p>
                        </div>
                      </div>
                      
                      <Button
                        onClick={handlePayment}
                        size="lg"
                        className="w-full"
                        disabled={paymentProcessing || booking}
                      >
                        {paymentProcessing ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Processing Payment...
                          </>
                        ) : (
                          'Complete Payment'
                        )}
                      </Button>
                      
                      <Button
                        variant="outline"
                        onClick={() => setShowPayment(false)}
                        className="w-full"
                        disabled={paymentProcessing || booking}
                      >
                        Back to Date Selection
                      </Button>
                    </>
                  ) : (
                    <div className="rounded-lg border bg-primary/10 p-6 text-center">
                      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary">
                        <Check className="h-6 w-6 text-primary-foreground" />
                      </div>
                      <p className="mb-2 font-semibold text-primary">Payment Successful!</p>
                      <p className="text-sm text-muted-foreground">
                        {booking ? 'Creating your booking...' : 'Redirecting to your bookings...'}
                      </p>
                      {booking && <Loader2 className="mx-auto mt-4 h-6 w-6 animate-spin text-primary" />}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          <div>
            <Card className="sticky top-20">
              <CardHeader>
                <CardTitle>Booking Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="overflow-hidden rounded-lg">
                  <img src={hotel.image_url} alt={hotel.name} className="h-32 w-full object-cover" />
                </div>
                
                <div>
                  <h3 className="font-semibold">{hotel.name}</h3>
                  <p className="text-sm text-muted-foreground">{hotel.location}</p>
                </div>

                <div className="space-y-2 border-t pt-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Room:</span>
                    <span className="font-medium">{room.room_type} ({room.room_number})</span>
                  </div>
                  {checkIn && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Check-in:</span>
                      <span className="font-medium">{format(checkIn, 'MMM dd, yyyy')}</span>
                    </div>
                  )}
                  {checkOut && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Check-out:</span>
                      <span className="font-medium">{format(checkOut, 'MMM dd, yyyy')}</span>
                    </div>
                  )}
                  {checkIn && checkOut && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Nights:</span>
                      <span className="font-medium">{calculateNights()}</span>
                    </div>
                  )}
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Price per night:</span>
                    <span className="font-medium">${room.price_per_night}</span>
                  </div>
                  {checkIn && checkOut && (
                    <div className="mt-2 flex justify-between text-lg font-bold">
                      <span>Total:</span>
                      <span className="text-primary">${calculateTotalPrice().toFixed(2)}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}