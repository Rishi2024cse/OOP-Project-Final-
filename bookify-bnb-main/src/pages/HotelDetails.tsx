import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Star, Users, Loader2, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

interface Hotel {
  id: string;
  name: string;
  location: string;
  description: string;
  price_per_night: number;
  rating: number;
  image_url: string;
  amenities: string[];
}

interface Room {
  id: string;
  room_number: string;
  room_type: string;
  capacity: number;
  price_per_night: number;
  amenities: string[];
  is_available: boolean;
}

export default function HotelDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchHotelDetails();
    }
  }, [id]);

  const fetchHotelDetails = async () => {
    try {
      const [hotelResponse, roomsResponse] = await Promise.all([
        supabase.from('hotels').select('*').eq('id', id).single(),
        supabase.from('rooms').select('*').eq('hotel_id', id),
      ]);

      if (hotelResponse.error) throw hotelResponse.error;
      if (roomsResponse.error) throw roomsResponse.error;

      setHotel(hotelResponse.data);
      setRooms(roomsResponse.data || []);
    } catch (error) {
      console.error('Error fetching hotel details:', error);
      toast.error('Failed to load hotel details');
    } finally {
      setLoading(false);
    }
  };

  const handleBookRoom = (roomId: string) => {
    if (!user) {
      toast.error('Please sign in to make a booking');
      navigate('/auth');
      return;
    }
    navigate(`/booking?hotelId=${id}&roomId=${roomId}`);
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

  if (!hotel) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-12 text-center">
          <p className="text-muted-foreground">Hotel not found</p>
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
        <Button
          variant="ghost"
          onClick={() => navigate('/hotels')}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Hotels
        </Button>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="mb-6 overflow-hidden rounded-lg">
              <img
                src={hotel.image_url}
                alt={hotel.name}
                className="h-96 w-full object-cover"
              />
            </div>

            <div className="mb-6">
              <div className="mb-2 flex items-center justify-between">
                <h1 className="text-4xl font-bold">{hotel.name}</h1>
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-accent text-accent" />
                  {hotel.rating}
                </Badge>
              </div>
              <p className="flex items-center gap-1 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                {hotel.location}
              </p>
            </div>

            <div className="mb-6">
              <h2 className="mb-3 text-2xl font-semibold">About</h2>
              <p className="text-muted-foreground">{hotel.description}</p>
            </div>

            <div className="mb-6">
              <h2 className="mb-3 text-2xl font-semibold">Amenities</h2>
              <div className="flex flex-wrap gap-2">
                {hotel.amenities.map((amenity) => (
                  <Badge key={amenity} variant="outline">
                    {amenity}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <div>
            <Card className="sticky top-20">
              <CardHeader>
                <CardTitle>Available Rooms</CardTitle>
                <CardDescription>Select a room to book</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {rooms.length === 0 ? (
                  <p className="text-center text-sm text-muted-foreground">
                    No rooms available at this hotel
                  </p>
                ) : (
                  rooms.map((room) => (
                    <Card key={room.id} className="overflow-hidden">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-lg">{room.room_type}</CardTitle>
                            <CardDescription>Room {room.room_number}</CardDescription>
                          </div>
                          <Badge variant={room.is_available ? 'default' : 'destructive'}>
                            {room.is_available ? 'Available' : 'Booked'}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="pb-3">
                        <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                          <Users className="h-4 w-4" />
                          Up to {room.capacity} guests
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {room.amenities.slice(0, 3).map((amenity) => (
                            <Badge key={amenity} variant="outline" className="text-xs">
                              {amenity}
                            </Badge>
                          ))}
                        </div>
                      </CardContent>
                      <CardFooter className="flex items-center justify-between pt-3">
                        <div>
                          <span className="text-xl font-bold text-primary">
                            ${room.price_per_night}
                          </span>
                          <span className="text-xs text-muted-foreground">/night</span>
                        </div>
                        <Button
                          onClick={() => handleBookRoom(room.id)}
                          disabled={!room.is_available}
                          size="sm"
                        >
                          Book Now
                        </Button>
                      </CardFooter>
                    </Card>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}