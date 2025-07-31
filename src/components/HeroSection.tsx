import { Button } from "@/components/ui/button2";
import { ArrowRight, Play } from "lucide-react";
import heroImage from "@/assets/img3.webp";
import { useNavigate } from "react-router-dom";

const HeroSection = () => {
  const navigate = useNavigate();
  const moveTologin = () => {
    navigate("/login");
  };
  return (
    <section className="relative min-h-screen bg-gradient-to-br from-muted/30 via-background to-secondary-light/20 pt-16">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-[80vh]">
          {/* Left Content */}
          <div className="space-y-8 lg:pr-8">
            <div className="space-y-6">
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary-light/20 border border-primary-light/30 text-primary-dark text-sm font-medium">
                <span className="w-2 h-2 bg-primary rounded-full mr-3 animate-pulse"></span>
                Connecting Local Producers Worldwide
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                Where{" "}
                <span className="bg-gradient-to-r from-primary to-primary-light bg-clip-text ">
                  Producers
                </span>{" "}
                Meet{" "}
                <span className="bg-gradient-to-r from-secondary-dark to-accent bg-clip-text text-transparent">
                  Wholesale
                </span>{" "}
                Opportunity
              </h1>

              <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-xl">
                Connect directly with verified wholesale buyers and expand your
                reach. From farm to factory, from artisan to enterprise -
                discover endless opportunities for your products.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="xl" className="group" onClick={moveTologin}>
                Join Now
                <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Button>

              {/* <Button variant="glass" size="xl" className="group">
                <Play className="mr-2 h-5 w-5" />
                Watch Demo
              </Button> */}
            </div>

            {/* Stats */}
            {/* <div className="grid grid-cols-3 gap-8 pt-8 border-t border-border/50">
              <div className="text-center lg:text-left">
                <div className="text-2xl md:text-3xl font-bold text-primary">
                  10K+
                </div>
                <div className="text-sm text-muted-foreground">
                  Active Producers
                </div>
              </div>
              <div className="text-center lg:text-left">
                <div className="text-2xl md:text-3xl font-bold text-secondary-dark">
                  5K+
                </div>
                <div className="text-sm text-muted-foreground">
                  Wholesale Buyers
                </div>
              </div>
              <div className="text-center lg:text-left">
                <div className="text-2xl md:text-3xl font-bold text-accent-warm">
                  $2M+
                </div>
                <div className="text-sm text-muted-foreground">
                  Monthly Volume
                </div>
              </div>
            </div> */}
          </div>

          {/* Right Illustration */}
          <div className="relative flex items-center justify-center lg:justify-end">
            <div className="relative">
              {/* Background Elements */}
              <div className="absolute -top-4 -left-4 w-72 h-72 bg-primary-light/20 rounded-full blur-3xl animate-pulse"></div>
              <div className="absolute -bottom-8 -right-8 w-96 h-96 bg-secondary-light/30 rounded-full blur-3xl animate-pulse delay-1000"></div>

              {/* Main Illustration */}
              <div className="relative z-10 max-w-lg lg:max-w-xl">
                <img
                  src={heroImage}
                  alt="Producers and industries working together"
                  className="w-full h-auto rounded-2xl shadow-2xl"
                />

                {/* Floating Elements */}
                <div className="absolute -top-6 -left-6 backdrop-blur-md bg-white/25 border border-white/18 rounded-lg p-4 shadow-lg animate-float">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-primary rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium">
                      Live Marketplace
                    </span>
                  </div>
                </div>

                <div className="absolute -bottom-4 -right-4 backdrop-blur-md bg-white/25 border border-white/18 rounded-lg p-4 shadow-lg animate-float delay-300">
                  <div className="text-xs ">Connected</div>
                  <div className="text-lg font-bold text-primary">24/7</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
