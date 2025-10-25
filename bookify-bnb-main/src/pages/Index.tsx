import { useNavigate } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Hotel, Star, Shield, CreditCard } from 'lucide-react';

export default function Index() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary-glow to-primary-light py-20 text-primary-foreground">
        <div className="container relative z-10">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="mb-6 text-5xl font-bold md:text-6xl">
              Discover Your Perfect Stay
            </h1>
            <p className="mb-8 text-xl opacity-90">
              Book luxury hotels worldwide with ease. Experience comfort, quality, and exceptional service.
            </p>
            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <Button size="lg" variant="secondary" onClick={() => navigate('/hotels')}>
                Explore Hotels
              </Button>
              <Button size="lg" variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20" onClick={() => navigate('/auth')}>
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="container py-20">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold">Why Choose LuxeStay?</h2>
          <p className="text-muted-foreground">Experience the best in hospitality</p>
        </div>
        
        <div className="grid gap-8 md:grid-cols-3">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Hotel className="h-8 w-8 text-primary" />
            </div>
            <h3 className="mb-2 text-xl font-semibold">Curated Selection</h3>
            <p className="text-muted-foreground">Handpicked luxury hotels in prime locations</p>
          </div>
          
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Star className="h-8 w-8 text-primary" />
            </div>
            <h3 className="mb-2 text-xl font-semibold">Best Prices</h3>
            <p className="text-muted-foreground">Competitive rates with no hidden fees</p>
          </div>
          
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Shield className="h-8 w-8 text-primary" />
            </div>
            <h3 className="mb-2 text-xl font-semibold">Secure Booking</h3>
            <p className="text-muted-foreground">Safe and protected reservations</p>
          </div>
        </div>
      </section>
    </div>
  );
}