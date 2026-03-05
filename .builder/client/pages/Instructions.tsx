import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { BookOpen, Key, Database, ShieldCheck, Zap } from 'lucide-react';

const Instructions = () => {
  const steps = [
    {
      title: "1. Ro'yxatdan o'tish",
      description: "Saytdan foydalanish uchun birinchi navbatda ro'yxatdan o'tishingiz kerak. 'Ro'yxatdan o'tish' tugmasini bosing va login/parolingizni kiriting.",
      icon: <Key className="h-6 w-6 text-primary" />
    },
    {
      title: "2. Tizimga kirish",
      description: "Yaratilgan login va parolingiz orqali tizimga kiring. Tizim sizga maxsus access token taqdim etadi.",
      icon: <ShieldCheck className="h-6 w-6 text-primary" />
    },
    {
      title: "3. Resurslar bilan ishlash",
      description: "Asosiy sahifada siz mavjud resurslarni ko'rishingiz, yangi resurs qo'shishingiz yoki mavjudlarini tahrirlashingiz mumkin.",
      icon: <Database className="h-6 w-6 text-primary" />
    }
  ];

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="text-center mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/5 text-primary rounded-full text-sm font-bold border border-primary/10">
            <BookOpen size={18} />
            YORIQNOMA
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">FusionApp dan qanday foydalanish kerak?</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Ushbu sahifada siz tizimning asosiy funksiyalari va ulardan foydalanish tartibi bilan tanishishingiz mumkin.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {steps.map((step, index) => (
            <Card key={index} className="relative overflow-hidden border-2 border-primary/5 transition-all hover:border-primary/20 hover:shadow-xl group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                {step.icon}
              </div>
              <CardHeader>
                <div className="mb-4">{step.icon}</div>
                <CardTitle>{step.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{step.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="space-y-8">
          <div className="flex items-center gap-3 border-b pb-4">
            <Zap className="text-yellow-500 fill-yellow-500" />
            <h2 className="text-2xl font-bold">Tez-tez so'raladigan savollar</h2>
          </div>

          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
              <AccordionTrigger className="text-lg font-semibold">Test rejimi nima degani?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-base leading-relaxed">
                Hozirda sayt test rejimida ishlamoqda. Bu shuni anglatadiki, kiritilgan barcha ma'lumotlar vaqtinchalik va server qayta ishga tushirilganda o'chib ketishi mumkin. 
                Shuningdek, biz doimiy ravishda yangi funksiyalar qo'shib boramiz va xatoliklarni bartaraf etamiz.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
              <AccordionTrigger className="text-lg font-semibold">API qanday ishlaydi?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-base leading-relaxed">
                Bizning API RESTful standartlariga muvofiq ishlaydi. Auth qismi uchun JWT (JSON Web Tokens) dan foydalaniladi. 
                Resurslar uchun GET, POST, PUT, PATCH va DELETE metodlari mavjud bo'lib, ular orqali ma'lumotlarni boshqarish mumkin.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3">
              <AccordionTrigger className="text-lg font-semibold">Maxfiylik va xavfsizlik</AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-base leading-relaxed">
                Sizning barcha kiritgan ma'lumotlaringiz himoyalangan. Parollar xeshlangan holda saqlanadi va uchinchi shaxslarga berilmaydi.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    </Layout>
  );
};

export default Instructions;
