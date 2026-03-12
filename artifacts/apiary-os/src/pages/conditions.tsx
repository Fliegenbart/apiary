import { useGetConditions } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout";
import { Card } from "@/components/ui";
import { Sun, CloudRain, Wind, Thermometer, Droplets, Flower } from "lucide-react";
import { motion } from "framer-motion";

export default function Conditions() {
  const { data: cond, isLoading } = useGetConditions();

  if (isLoading) return <AppLayout><div className="flex h-screen items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div></AppLayout>;
  
  if (!cond) return null;

  return (
    <AppLayout>
      <div className="p-6 pt-12">
        <header className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-foreground">Bedingungen</h1>
          <p className="text-muted-foreground mt-2">Aktuelle Wetter- und Trachtdaten für Ihre Völker.</p>
        </header>

        <Card className="bg-gradient-to-br from-sky-400 to-indigo-600 text-white border-none shadow-xl shadow-sky-900/20 mb-6 p-6 relative overflow-hidden">
          <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-white/10 blur-3xl rounded-full" />
          <div className="relative z-10 flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2 mb-2 text-white/90">
                <Sun className="w-5 h-5" />
                <span className="font-medium">{cond.description}</span>
              </div>
              <h2 className="text-6xl font-light font-serif tracking-tighter">{cond.temperature}°</h2>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mt-8 pt-6 border-t border-white/20 relative z-10">
            <div className="flex items-center gap-3">
              <Droplets className="w-5 h-5 text-white/70" />
              <div>
                <p className="text-xs text-white/70 font-medium uppercase tracking-wider">Feuchtigkeit</p>
                <p className="text-lg font-semibold">{cond.humidity}%</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Wind className="w-5 h-5 text-white/70" />
              <div>
                <p className="text-xs text-white/70 font-medium uppercase tracking-wider">Wind</p>
                <p className="text-lg font-semibold">{cond.windSpeed} km/h</p>
              </div>
            </div>
          </div>
        </Card>

        <h3 className="font-serif font-bold text-xl mb-4">Imker-Empfehlung</h3>
        <Card className="p-5 mb-8 border-l-4 border-l-primary bg-amber-50/50">
          <div className="flex gap-4">
            <div className="mt-1">
              <Flower className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h4 className="font-bold text-foreground mb-1">Tracht: {cond.nectarFlow}</h4>
              <p className="text-sm text-foreground/80 leading-relaxed">{cond.recommendation}</p>
            </div>
          </div>
        </Card>

        <h3 className="font-serif font-bold text-xl mb-4">Vorschau</h3>
        <div className="space-y-3">
          {cond.forecast.map((day, i) => (
            <motion.div key={day.day} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}>
              <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-border/50">
                <div className="w-24 font-medium">{day.day}</div>
                <div className="flex items-center justify-center w-10">
                  {day.icon.includes('rain') ? <CloudRain className="w-5 h-5 text-blue-400"/> : <Sun className="w-5 h-5 text-amber-500"/>}
                </div>
                <div className="flex items-center gap-3 w-24 justify-end">
                  <span className="font-bold">{day.tempHigh}°</span>
                  <span className="text-muted-foreground">{day.tempLow}°</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
