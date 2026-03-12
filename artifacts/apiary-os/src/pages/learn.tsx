import { useGetLearnContent } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout";
import { Card, Badge } from "@/components/ui";
import { BookOpen, Sprout, Snowflake, Sun } from "lucide-react";
import { motion } from "framer-motion";

export default function Learn() {
  const { data: content, isLoading } = useGetLearnContent();

  if (isLoading) return <AppLayout><div className="flex h-screen items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div></AppLayout>;

  return (
    <AppLayout>
      <div className="p-6 pt-12">
        <header className="mb-8">
          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-4">
            <BookOpen className="w-6 h-6" />
          </div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Akademie</h1>
          <p className="text-muted-foreground mt-2">Wissen, Tipps und saisonale Aufgaben für Ihre Imkerei.</p>
        </header>

        <div className="grid gap-6">
          {content?.map((item, i) => (
            <motion.div key={item.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <Card className="overflow-hidden border-none shadow-md">
                <div className="h-32 bg-stone-100 flex items-center justify-center relative overflow-hidden">
                   {/* Abstract background representation */}
                  <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" />
                  {item.season === 'Frühling' && <Sprout className="w-12 h-12 text-emerald-500 relative z-10" />}
                  {item.season === 'Sommer' && <Sun className="w-12 h-12 text-amber-500 relative z-10" />}
                  {item.season === 'Winter' && <Snowflake className="w-12 h-12 text-blue-400 relative z-10" />}
                  {!item.season && <BookOpen className="w-12 h-12 text-stone-400 relative z-10" />}
                </div>
                <div className="p-5">
                  <div className="flex justify-between items-center mb-3">
                    <Badge variant="outline" className="text-[10px] uppercase tracking-wider">{item.category}</Badge>
                    {item.season && <span className="text-xs font-medium text-muted-foreground">{item.season}</span>}
                  </div>
                  <h3 className="text-xl font-serif font-bold mb-2 leading-tight">{item.title}</h3>
                  <p className="text-sm text-foreground/80 leading-relaxed line-clamp-3">{item.content}</p>
                  
                  <button className="mt-4 text-primary text-sm font-medium hover:underline">Weiterlesen →</button>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
