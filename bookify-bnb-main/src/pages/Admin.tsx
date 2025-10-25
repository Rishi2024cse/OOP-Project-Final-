import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Navbar } from '@/components/Navbar';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Hotel, Bed, Calendar, Users } from 'lucide-react';

function AdminContent() {
  const [stats, setStats] = useState({ hotels: 0, rooms: 0, bookings: 0 });
  const [bookings, setBookings] = useState<any[]>([]);

  useEffect(() => {
    fetchStats();
    fetchAllBookings();
  }, []);

  const fetchStats = async () => {
    const [hotelsRes, roomsRes, bookingsRes] = await Promise.all([
      supabase.from('hotels').select('id', { count: 'exact', head: true }),
      supabase.from('rooms').select('id', { count: 'exact', head: true }),
      supabase.from('bookings').select('id', { count: 'exact', head: true }),
    ]);
    setStats({
      hotels: hotelsRes.count || 0,
      rooms: roomsRes.count || 0,
      bookings: bookingsRes.count || 0,
    });
  };

  const fetchAllBookings = async () => {
    const { data } = await supabase
      .from('bookings')
      .select(`*, hotels(name), rooms(room_number), profiles(email, full_name)`)
      .order('created_at', { ascending: false })
      .limit(20);
    setBookings(data || []);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container py-8">
        <h1 className="mb-8 text-4xl font-bold">Admin Dashboard</h1>
        
        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Hotels</CardTitle>
              <Hotel className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.hotels}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Rooms</CardTitle>
              <Bed className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.rooms}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">All Bookings</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.bookings}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="bookings">
          <TabsList>
            <TabsTrigger value="bookings">All Bookings</TabsTrigger>
          </TabsList>
          <TabsContent value="bookings" className="space-y-4">
            {bookings.map((booking) => (
              <Card key={booking.id}>
                <CardContent className="flex items-center justify-between p-6">
                  <div className="space-y-1">
                    <p className="font-medium">{booking.hotels.name} - Room {booking.rooms.room_number}</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      <span>{booking.profiles.full_name || booking.profiles.email}</span>
                    </div>
                  </div>
                  <Badge variant={booking.status === 'confirmed' ? 'default' : 'destructive'}>
                    {booking.status}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

export default function Admin() {
  return (
    <ProtectedRoute requireAdmin>
      <AdminContent />
    </ProtectedRoute>
  );
}