"use client";
import "@/app/globals.css";

import React, { useState } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import {
  MapPin, Clock, Search, Send, Menu, CheckCircle, Flame,
  Bike, Phone, Star, Instagram, Facebook,
  Smartphone, Apple, PlayCircle, ShieldCheck,
  ArrowRight, Users, Utensils, MessageCircle, X, HelpCircle,
  Zap, Wallet, CreditCard, Banknote, Map as MapIcon, ChevronDown
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { PizzaSvg, BurgerSvg } from '../components/FoodIcons';

export default function DeliveryLandingPage() {
  const [email, setEmail] = useState("");
  const [favRestaurant, setFavRestaurant] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [activeOrderIdx, setActiveOrderIdx] = useState(0);
  const [showAppPopup, setShowAppPopup] = useState(false);
  const [faqOpen, setFaqOpen] = useState<number | null>(null);

  const [resName, setResName] = useState("");
  const [resEmail, setResEmail] = useState("");
  const [resSubmitted, setResSubmitted] = useState(false);

  const orders = [
    { name: "أحمد سعيد", location: "دمشق، المزة", eta: 15, bbox: "bbox=36.262512%2C33.490812%2C36.315041%2C33.525691" },
    { name: "سارة الاحمد", location: "دمشق، الشعلان", eta: 8, bbox: "bbox=36.285887%2C33.513512%2C36.312151%2C33.530951" },
    { name: "عمر كمال", location: "دمشق، مشروع دمر", eta: 22, bbox: "bbox=36.216393%2C33.518621%2C36.242657%2C33.536061" },
    { name: "محمود حسن", location: "دمشق، باب توما", eta: 12, bbox: "bbox=36.305041%2C33.508512%2C36.321305%2C33.525952" }
  ];

  React.useEffect(() => {
    const timer = setInterval(() => {
      setActiveOrderIdx((prev) => (prev + 1) % orders.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [orders.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      try {
        const response = await fetch('/api/delivery-waitlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, restaurant: favRestaurant }),
        });

        if (response.ok) {
          setSubmitted(true);
          setEmail("");
          if (showAppPopup) {
            setTimeout(() => setShowAppPopup(false), 2000);
          }
        }
      } catch (error) {
        console.error("Waitlist Error:", error);
      }
    }
  };

  const handleResSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (resName && resEmail) {
      try {
        const response = await fetch('/api/restaurant-registration', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: resName, email: resEmail }),
        });

        if (response.ok) {
          setResSubmitted(true);
          setResName("");
          setResEmail("");
        }
      } catch (error) {
        console.error("Restaurant Registration Error:", error);
      }
    }
  };

  const { scrollYProgress: globalScroll } = useScroll();
  const bikeY = useTransform(globalScroll, [0, 1], ["5vh", "85vh"]);
  const bikeOpacity = useTransform(globalScroll, [0, 0.05, 0.95, 1], [0, 1, 1, 0]);

  const primaryGreen = "#3D4F1E";
  const energeticOrange = "#FF6B00";

  return (
    <div dir="rtl" className="w-full min-h-screen bg-[#FDFDFD] font-sans selection:bg-[#3D4F1E] selection:text-white pb-0 overflow-x-hidden">

      <AnimatePresence>
        {showAppPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-3xl p-8 max-w-md w-full relative shadow-2xl text-center"
            >
              <button
                onClick={() => setShowAppPopup(false)}
                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>

              <div className="w-20 h-20 bg-[#3D4F1E]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Smartphone className="w-10 h-10 text-[#3D4F1E]" />
              </div>

              <h3 className="text-2xl font-black text-gray-900 mb-3">التطبيق قادم قريباً جداً!</h3>
              <p className="text-gray-600 mb-8 leading-relaxed">
                نحن في المراحل النهائية من الاختبار. سجل بريدك لتكون أول من يحصل على رابط التحميل عند الإطلاق وتستفيد من خصومات مميزة.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="email"
                  required
                  value={email}
                  disabled={submitted}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="أدخل بريدك الإلكتروني"
                  className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:ring-2 focus:ring-[#3D4F1E] outline-none transition-all text-center"
                />
                <input
                  type="text"
                  value={favRestaurant}
                  disabled={submitted}
                  onChange={(e) => setFavRestaurant(e.target.value)}
                  placeholder="ما هو مطعمك المفضل؟ (اختياري)"
                  className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 focus:ring-2 focus:ring-[#3D4F1E] outline-none transition-all text-center"
                />
                <button
                  type="submit"
                  disabled={submitted}
                  className="w-full py-4 rounded-2xl font-bold bg-[#3D4F1E] text-white hover:bg-[#2D3A16] transition-all flex items-center justify-center gap-2"
                >
                  {submitted ? 'تم تسجيل اهتمامك!' : 'أبلغني عند التوفّر'}
                  {!submitted && <Send size={18} className="rotate-180" />}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        style={{
          y: bikeY,
          opacity: bikeOpacity,
          left: "clamp(4%, 6%, 8%)",
        }}
        className="fixed z-[100] pointer-events-none flex flex-col items-center"
      >
        <div className="bg-[#3D4F1E] text-white px-3 py-1 md:px-5 md:py-2 rounded-full text-[8px] md:text-[10px] font-black mb-2 md:mb-4 shadow-xl border md:border-2 border-white flex items-center gap-1 md:gap-2 whitespace-nowrap">
          زيتون دليفري جايك! 🛵
        </div>

        <motion.div
          animate={{ rotate: [-2, 2, -2] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="bg-white/80 backdrop-blur-md p-2 md:p-4 rounded-full shadow-2xl border-2 md:border-4 border-[#3D4F1E] flex items-center justify-center transform scale-90 md:scale-100"
        >
          <Bike className="w-5 h-5 md:w-10 md:h-10 text-[#3D4F1E]" strokeWidth={2.5} />
        </motion.div>
      </motion.div>

      <section className="relative pt-24 pb-16 lg:pt-32 lg:pb-24 px-4 overflow-hidden">

        <div className="absolute inset-0 z-0 overflow-hidden">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#3D4F1E]/5 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3"></div>
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-orange-500/5 rounded-full blur-[100px] translate-y-1/3 -translate-x-1/4"></div>

          <motion.div
            animate={{
              y: [0, -20, 0],
              rotate: [0, 5, 0]
            }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-20 left-[10%] w-32 h-32 md:w-48 md:h-48 opacity-20 pointer-events-none"
          >
            <BurgerSvg />
          </motion.div>

          <motion.div
            animate={{
              y: [0, 30, 0],
              rotate: [0, -10, 0]
            }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute bottom-40 right-[15%] w-40 h-40 md:w-64 md:h-64 opacity-20 pointer-events-none"
          >
            <PizzaSvg />
          </motion.div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col items-center text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-8"
            >
              <div className="relative w-28 h-28 md:w-36 md:h-36 rounded-3xl transform rotate-6 border-4 border-[#3D4F1E]/10 p-2 bg-white shadow-2xl overflow-hidden">
                <Image
                  src="/delivey.jpg"
                  alt="Zaytoon Delivery Logo"
                  fill
                  className="object-cover rounded-2xl transform -rotate-6"
                  priority
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-100 text-orange-700 font-bold text-sm mb-6 border border-orange-200"
            >
              <Flame size={16} className="animate-bounce" />
              سجل الآن واحصل على خصومات مميزة
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-5xl md:text-7xl font-black text-gray-900 leading-[1.1] mb-6"
            >
              التوصيل <span className="text-[#3D4F1E]">الأذكى</span> <br className="hidden md:block" /> في شوارع سوريا
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto mb-12 leading-relaxed font-medium"
            >
              من مطعمك المفضل لباب بيتك بلمسة واحدة. صُمم زيتون ليكون رفيقك اليومي في دمشق، بسرعة فائقة وتكلفة أقل.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="w-full max-w-2xl mb-12"
            >
              <form onSubmit={handleSubmit} className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-[#3D4F1E] to-orange-500 rounded-[2rem] blur opacity-25 group-hover:opacity-40 transition duration-500"></div>
                <div className="relative flex flex-col p-2 bg-white rounded-[2rem] shadow-xl border border-gray-100 overflow-hidden gap-2">
                  <div className="flex flex-col md:flex-row gap-2">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="بريدك الإلكتروني لتصلك العروض"
                      className="flex-1 px-8 py-4 text-base text-gray-800 placeholder-gray-400 focus:outline-none text-right bg-transparent border-b md:border-b-0 border-gray-100"
                    />
                    <div className="hidden md:block w-px bg-gray-100 my-2"></div>
                    <input
                      type="text"
                      value={favRestaurant}
                      onChange={(e) => setFavRestaurant(e.target.value)}
                      placeholder="مطعمك المفضل؟ (اختياري)"
                      className="flex-1 px-8 py-4 text-base text-gray-800 placeholder-gray-400 focus:outline-none text-right bg-transparent"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-[#3D4F1E] hover:bg-[#2D3A16] text-white px-10 py-4 rounded-xl font-black text-lg transition-all transform active:scale-95 shadow-lg flex items-center justify-center gap-3"
                  >
                    {submitted ? 'تم الانضمام' : 'سجل ليصلك موعد الإطلاق'}
                    {!submitted && <ArrowRight size={20} className="rotate-180" />}
                  </button>
                </div>
                {submitted && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-green-600 font-bold text-center">
                    شكراً لك! سنرسل لك كود الخصم فور الإطلاق.
                  </motion.p>
                )}
              </form>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-wrap justify-center gap-4"
            >
              <button
                onClick={() => setShowAppPopup(true)}
                className="flex items-center gap-3 bg-black text-white px-8 py-4 rounded-2xl hover:bg-gray-900 transition-all border border-gray-800 group"
              >
                <Apple size={32} />
                <div className="text-right">
                  <div className="text-[10px] opacity-60 font-bold uppercase leading-none">Coming Soon on</div>
                  <div className="text-lg font-black leading-tight">App Store</div>
                </div>
              </button>

              <button
                onClick={() => setShowAppPopup(true)}
                className="flex items-center gap-3 bg-black text-white px-8 py-4 rounded-2xl hover:bg-gray-900 transition-all border border-gray-800 group"
              >
                <PlayCircle size={32} className="text-blue-400" />
                <div className="text-right">
                  <div className="text-[10px] opacity-60 font-bold uppercase leading-none">Coming Soon on</div>
                  <div className="text-lg font-black leading-tight">Google Play</div>
                </div>
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-12 bg-white border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-4 divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-gray-100 uppercase tracking-tighter">
            <div className="flex flex-col items-center text-center p-4">
              <div className="text-4xl font-black text-[#FF6B00] mb-2">+21</div>
              <div className="text-gray-500 font-bold text-sm">مطعم مسجل في دمشق</div>
            </div>
            <div className="flex flex-col items-center text-center p-4">
              <div className="text-4xl font-black text-[#3D4F1E] mb-2">+366</div>
              <div className="text-gray-500 font-bold text-sm">مستخدم بانتظار الانطلاق</div>
            </div>
            <div className="flex flex-col items-center text-center p-4">
              <div className="text-xl font-black text-gray-900 leading-tight">
                أول تطبيق توصيل <span className="text-[#3D4F1E]">ذكي</span> في سوريا
              </div>
              <div className="text-gray-400 font-medium text-xs mt-2">نستخدم أحدث التقنيات لخدمتكم</div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-gray-900 mb-4">كيف يعمل زيتون؟</h2>
            <p className="text-gray-500 text-lg">ثلاث خطوات بسيطة وتبدأ وجبتك بالتحليق إليك</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">

            <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-gray-100 -translate-y-1/2 z-0"></div>

            {[
              { icon: <Utensils className="w-8 h-8" />, title: "اختار مطعمك", desc: "تصفح مئات المطاعم المختارة في دمشق واكتشف أطباق جديدة." },
              { icon: <Zap className="w-8 h-8" />, title: "اطلب بضغطة", desc: "أضف ما تحب للسلة وأكد طلبك بلمحة بصر." },
              { icon: <Bike className="w-8 h-8" />, title: "استلم وجبتك", desc: "تتبع السائق مباشرة على الخريطة حتى يصل لباب منزلك." }
            ].map((step, i) => (
              <div key={i} className="relative z-10 flex flex-col items-center text-center">
                <div className="w-20 h-20 bg-white border-2 border-gray-100 rounded-3xl flex items-center justify-center text-[#3D4F1E] shadow-xl mb-6 transform rotate-3 group-hover:rotate-0 transition-transform">
                  {step.icon}
                </div>
                <h3 className="text-2xl font-black text-gray-900 mb-3">{step.title}</h3>
                <p className="text-gray-600 leading-relaxed font-medium px-4">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#3D4F1E] py-24 relative overflow-hidden text-white w-full">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:20px_20px]"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center text-right">
            <div>
              <h2 className="text-4xl md:text-5xl font-black mb-8">تجربة طلب تليق بك</h2>
              <div className="space-y-10">
                {[
                  { icon: <MapPin />, title: "تحديد دقيق للموقع (GPS)", desc: "باستخدام خرائط دقيقة نضمن وصول السائق لباب منزلك دون اتصالات إضافية." },
                  { icon: <Star />, title: "أفضل المطاعم المحلية", desc: "اختر من بين مئات المطاعم المختارة بعناية: شاورما، برغر، بيتزا والمزيد." },
                  { icon: <ShieldCheck />, title: "بيانات محمية ودفع آمن", desc: "خصوصيتك أولويتنا، جميع بياناتك ومعاملاتك مشفرة ومحمية بالكامل." }
                ].map((feat, i) => (
                  <div key={i} className="flex gap-6 items-start group">
                    <div className="bg-white/10 p-4 rounded-2xl flex-shrink-0 backdrop-blur-md border border-white/5 group-hover:bg-white/20 transition-all">
                      {React.cloneElement(feat.icon as React.ReactElement<any>, { className: "w-8 h-8 text-orange-400" })}
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold mb-2">{feat.title}</h3>
                      <p className="text-white/70 text-lg leading-relaxed">{feat.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative h-[600px] flex justify-center items-center w-full">

              <motion.div
                initial={{ rotate: -5, opacity: 0, x: -50, scale: 0.9 }}
                whileInView={{ rotate: -15, opacity: 0.8, x: 140, scale: 0.95 }}
                viewport={{ once: true }}
                className="absolute w-[300px] h-[600px] bg-white rounded-[3rem] border-[14px] border-gray-900 shadow-2xl overflow-hidden hidden sm:block"
              >
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-24 h-6 bg-gray-900 rounded-full z-50"></div>
                <div className="p-6 pt-12 pb-4 bg-white border-b border-gray-100">
                  <div className="flex justify-between items-center mb-4">
                    <div className="w-8 h-8 bg-[#3D4F1E]/10 rounded-full flex items-center justify-center">
                      <Menu className="w-4 h-4 text-[#3D4F1E]" />
                    </div>
                    <div className="flex flex-col items-center">
                      <span className="text-[10px] text-gray-400 uppercase font-black">Deliver To</span>
                      <span className="text-xs font-black text-gray-900">دمشق، المزة</span>
                    </div>
                    <div className="w-8 h-8 bg-gray-100 rounded-full overflow-hidden">
                      <span className="flex h-full items-center justify-center text-xs font-bold text-[#3D4F1E]">م</span>
                    </div>
                  </div>
                  <div className="bg-gray-100 rounded-full px-4 py-2 flex items-center gap-2">
                    <Search className="w-4 h-4 text-gray-400" />
                    <span className="text-xs text-gray-400 font-bold">بدك شاورما ولا برغر؟</span>
                  </div>
                </div>
                <div className="px-4 py-4 overflow-x-auto flex gap-3 no-scrollbar">
                  {["الكل", "شاورما", "برغر", "بيتزا"].map((cat, i) => (
                    <div key={i} className={`${i === 0 ? 'bg-[#3D4F1E] text-white' : 'bg-gray-100 text-gray-600'} px-4 py-2 rounded-full text-xs font-black whitespace-nowrap`}>
                      {cat}
                    </div>
                  ))}
                </div>
                <div className="px-5 font-black text-sm text-gray-900 mb-3">مطاعم مختارة</div>
                <div className="px-5 space-y-4">
                  {[1, 2].map(i => (
                    <div key={i} className="rounded-2xl overflow-hidden bg-white border border-gray-100 shadow-sm">
                      <div className="h-24 bg-gray-200 relative">
                        <Image src={`https://images.unsplash.com/photo-${i === 1 ? '1513104890138-7c749659a591' : '1561758033-d89a9ad46330'}?w=400&h=200&fit=crop`} fill alt="Food" className="object-cover" />
                      </div>
                      <div className="p-3 text-right">
                        <div className="font-black text-xs text-gray-900 mb-1">{i === 1 ? 'بيتزا روما' : 'زين الشام'}</div>
                        <div className="text-[10px] text-gray-400">★ 4.9 • 20 دقيقة</div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={{ y: 50, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                animate={{ y: [0, -10, 0] }}
                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                className="absolute z-20 w-[300px] h-[600px] bg-white rounded-[3rem] border-[14px] border-gray-900 shadow-2xl overflow-hidden"
              >
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-24 h-6 bg-gray-900 rounded-full z-50"></div>

                <div className="relative w-full h-full hidden sm:block">
                  <iframe
                    title="Map"
                    src={`https://www.openstreetmap.org/export/embed.html?${orders[activeOrderIdx].bbox}&layer=mapnik`}
                    className="w-full h-full border-0 pointer-events-none grayscale brightness-90 saturate-50"
                  />
                  <div className="absolute bottom-6 inset-x-0 mx-auto w-[90%] z-30">
                    <div className="bg-white rounded-3xl p-5 shadow-2xl border border-gray-100 text-center">
                      <div className="flex flex-col items-center gap-3 mb-4">
                        <div className="w-16 h-16 bg-gray-100 rounded-full overflow-hidden border-2 border-[#3D4F1E]">
                          <Image src="https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=150&h=150&fit=crop" width={64} height={64} alt="Driver" />
                        </div>
                        <div className="font-black text-gray-900 text-lg">{orders[activeOrderIdx].name}</div>
                      </div>
                      <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden mb-4">
                        <div className="bg-[#3D4F1E] h-full w-2/3 rounded-full"></div>
                      </div>
                      <div className="bg-gray-50 rounded-2xl p-3 font-black text-sm text-[#3D4F1E]">
                        يصل خلال {orders[activeOrderIdx].eta} دقيقة
                      </div>
                    </div>
                  </div>
                </div>

                <div className="relative w-full h-full block sm:hidden">
                  <div className="p-6 pt-12 pb-4 bg-white border-b border-gray-100">
                    <div className="flex justify-between items-center mb-4">
                      <div className="w-8 h-8 bg-[#3D4F1E]/10 rounded-full flex items-center justify-center">
                        <Menu className="w-4 h-4 text-[#3D4F1E]" />
                      </div>
                      <div className="flex flex-col items-center">
                        <span className="text-[10px] text-gray-400 uppercase font-black">Deliver To</span>
                        <span className="text-xs font-black text-gray-900">دمشق، المزة</span>
                      </div>
                      <div className="w-8 h-8 bg-gray-100 rounded-full overflow-hidden">
                        <span className="flex h-full items-center justify-center text-xs font-bold text-[#3D4F1E]">م</span>
                      </div>
                    </div>
                    <div className="bg-gray-100 rounded-full px-4 py-2 flex items-center gap-2">
                      <Search className="w-4 h-4 text-gray-400" />
                      <span className="text-xs text-gray-400 font-bold">بدك شاورما ولا برغر؟</span>
                    </div>
                  </div>
                  <div className="px-4 py-4 overflow-x-auto flex gap-3 no-scrollbar">
                    {["الكل", "شاورما", "برغر", "بيتزا"].map((cat, i) => (
                      <div key={i} className={`${i === 0 ? 'bg-[#3D4F1E] text-white' : 'bg-gray-100 text-gray-600'} px-4 py-2 rounded-full text-xs font-black whitespace-nowrap`}>
                        {cat}
                      </div>
                    ))}
                  </div>
                  <div className="px-5 font-black text-sm text-gray-900 mb-3">مطاعم مختارة</div>
                  <div className="px-5 space-y-4">
                    {[1, 2].map(i => (
                      <div key={i} className="rounded-2xl overflow-hidden bg-white border border-gray-100 shadow-sm">
                        <div className="h-24 bg-gray-200 relative">
                          <Image src={`https://images.unsplash.com/photo-${i === 1 ? '1513104890138-7c749659a591' : '1561758033-d89a9ad46330'}?w=400&h=200&fit=crop`} fill alt="Food" className="object-cover" />
                        </div>
                        <div className="p-3 text-right">
                          <div className="font-black text-xs text-gray-900 mb-1">{i === 1 ? 'بيتزا روما' : 'زين الشام'}</div>
                          <div className="text-[10px] text-gray-400">★ 4.9 • 20 دقيقة</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </motion.div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-[#FAFAFA]">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center gap-16">
            <div className="flex-1 text-right">
              <h2 className="text-4xl font-black text-gray-900 mb-6">طرق دفع مرنة وآمنة</h2>
              <p className="text-gray-600 text-lg mb-10 leading-relaxed font-medium">
                ادفع بالطريقة اللي بتناسبك. سواء كنت بتفضل الكاش أو المحافظ الإلكترونية، زيتون بيوفرلك الأمان والراحة في كل طلب.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[
                  { icon: <Banknote className="text-green-600" />, title: "الدفع عند الاستلام", desc: "كاش عند باب البيت." },
                  { icon: <Wallet className="text-blue-600" />, title: "المحافظ الإلكترونية", desc: "دعم سيريتل كاش وشام كاش." },
                  { icon: <Smartphone className="text-purple-600" />, title: "الدفع الرقمي", desc: "قريباً دعم البطاقات المصرفية." },
                  { icon: <ShieldCheck className="text-[#3D4F1E]" />, title: "دفع آمن 100%", desc: "عملياتك مشفرة بالكامل." }
                ].map((m, i) => (
                  <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-start gap-4">
                    <div className="p-3 bg-gray-50 rounded-xl">{m.icon}</div>
                    <div>
                      <h4 className="font-black text-gray-900 mb-1">{m.title}</h4>
                      <p className="text-xs text-gray-400 font-bold">{m.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex-1 grid grid-cols-2 gap-4 w-full max-w-md">
              <div className="aspect-square bg-white rounded-[2.5rem] shadow-xl flex items-center justify-center p-8 border border-gray-50 border-b-8 border-b-orange-500">
                <Image src="/syriatel-cash.png" width={100} height={100} alt="Syriatel Cash" className="object-contain opacity-80" />
              </div>
              <div className="aspect-square bg-white rounded-[2.5rem] shadow-xl flex items-center justify-center p-8 border border-gray-50 border-b-8 border-b-[#3D4F1E] mt-8">
                <Image src="/sham-cash.png" width={120} height={120} alt="Sham Cash" className="object-contain opacity-90" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="bg-[#3D4F1E] rounded-[3rem] p-12 md:p-20 relative overflow-hidden text-center text-white">
            <div className="absolute inset-0 opacity-20">
              <MapIcon className="w-full h-full scale-150 -rotate-12" />
            </div>
            <div className="relative z-10">
              <h2 className="text-4xl md:text-5xl font-black mb-6">أين نعمل؟</h2>
              <p className="text-xl text-white/80 max-w-2xl mx-auto mb-12 font-medium">
                نحن نبدأ رحلتنا من قلب العاصمة <span className="text-orange-400 font-bold">دمشق</span>، وسنتوسع قريباً لتغطية كافة المحافظات السورية.
              </p>

              <div className="flex flex-wrap justify-center gap-4 text-sm font-black">
                {["المزة", "الشعلان", "مشروع دمر", "باب توما", "التجارة", "كفرسوسة", "المالكي"].map((area, i) => (
                  <span key={i} className="px-6 py-3 bg-white/10 rounded-full border border-white/20 backdrop-blur-sm">
                    {area}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-orange-50 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-orange-200 via-orange-500 to-orange-200"></div>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col items-center text-center">
            <div className="inline-block p-4 bg-orange-500 text-white rounded-3xl mb-8 shadow-lg shadow-orange-200">
              <Utensils size={40} />
            </div>
            <h2 className="text-4xl font-black text-gray-900 mb-6">عندك مطعم؟</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-12 font-medium">
              انضم لعائلة زيتون وزيد مبيعاتك. نحن منوفرلك أحدث أنظمة الطلب والتوصيل لتركز إنت على جودة أكلك ونحن منوصل الباقي.
            </p>

            <div className="w-full max-w-2xl bg-white p-8 md:p-12 rounded-[2.5rem] shadow-xl border border-orange-100">
              {!resSubmitted ? (
                <form onSubmit={handleResSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-right">
                    <div className="space-y-2">
                      <label htmlFor="resName" className="block text-sm font-black text-gray-700 pr-2">اسم المطعم</label>
                      <input
                        id="resName"
                        type="text"
                        required
                        value={resName}
                        onChange={(e) => setResName(e.target.value)}
                        placeholder="مثلاً: مطعم الياسمين"
                        className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-transparent focus:bg-white focus:border-orange-500 outline-none transition-all text-right"
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="resEmail" className="block text-sm font-black text-gray-700 pr-2">البريد الإلكتروني</label>
                      <input
                        id="resEmail"
                        type="email"
                        required
                        value={resEmail}
                        onChange={(e) => setResEmail(e.target.value)}
                        placeholder="restaurant@email.com"
                        className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-transparent focus:bg-white focus:border-orange-500 outline-none transition-all text-right"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white py-5 rounded-2xl font-black text-xl transition-all transform active:scale-95 shadow-lg shadow-orange-200 flex items-center justify-center gap-3"
                  >
                    سجل مطعمك معنا الآن
                    <MessageCircle size={24} />
                  </button>
                  <p className="text-xs text-gray-400 font-bold">من خلال التسجيل، أنت توافق على شروط الانضمام لشركاء زيتون.</p>
                </form>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-12"
                >
                  <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle size={40} />
                  </div>
                  <h3 className="text-2xl font-black text-gray-900 mb-3">شكراً لاهتمامك!</h3>
                  <p className="text-gray-500 font-bold">لقد تلقينا طلبك وسيقوم فريقنا بالتواصل معك قريباً لشرح كافة التفاصيل.</p>
                </motion.div>
              )}
            </div>

            <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 w-full max-w-4xl">
              <div className="flex flex-col items-center">
                <div className="text-3xl font-black text-orange-500 mb-1">+25%</div>
                <div className="text-xs text-gray-400 font-black">زيادة بالمبيعات</div>
              </div>
              <div className="flex flex-col items-center">
                <div className="text-3xl font-black text-orange-500 mb-1">0%</div>
                <div className="text-xs text-gray-400 font-black">رسوم خفية</div>
              </div>
              <div className="flex flex-col items-center">
                <div className="text-3xl font-black text-orange-500 mb-1">24/7</div>
                <div className="text-xs text-gray-400 font-black">دعم تقني</div>
              </div>
              <div className="flex flex-col items-center">
                <div className="text-3xl font-black text-orange-500 mb-1">25k</div>
                <div className="text-xs text-gray-400 font-black">مستخدم نشط</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-white">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-4xl font-black text-gray-900 mb-12 text-center">الأسئلة الشائعة</h2>
          <div className="space-y-4">
            {[
              { q: "متى سيتم إطلاق تطبيق زيتون رسمياً؟", a: "نحن في المراحل النهائية من الاختبار التجريبي بدمشق، ومن المتوقع الإطلاق الرسمي خلال الأسابيع القليلة القادمة. سجل بريدك لتكون أول من يعلم!" },
              { q: "ما هي تكلفة التوصيل؟", a: "نسعى لتقديم أقل تكلفة توصيل في دمشق، مع نظام تسعير عادل يعتمد على المسافة المقطوعة لخدمتك بشكل أفضل." },
              { q: "كيف أقوم بتسجيل مطعمي؟", a: "يرجى التواصل معنا عبر الواتساب أو البريد الإلكتروني المخصص للشركاء، وسيقوم فريقنا بزيارتك وتزويدك بكافة التفاصيل." },
              { q: "هل يتوفر زيتون على هواتف الآيفون؟", a: "نعم بكل تأكيد، التطبيق سيتوفر على متجري App Store و Google Play في وقت واحد عند الإطلاق." }
            ].map((item, i) => (
              <div key={i} className="border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
                <button
                  onClick={() => setFaqOpen(faqOpen === i ? null : i)}
                  className="w-full flex items-center justify-between p-6 text-right hover:bg-gray-50 transition-colors"
                >
                  <span className="font-black text-gray-900 text-lg">{item.q}</span>
                  <ChevronDown className={`text-gray-400 transition-transform ${faqOpen === i ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {faqOpen === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="p-6 pt-0 text-gray-500 font-medium leading-relaxed border-t border-gray-50 decoration-orange-500">
                        {item.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-[#Fdfdfd] py-12 px-4 text-center border-t border-gray-50">
        <div className="max-w-4xl mx-auto flex flex-col items-center">
          <p className="text-gray-400 text-sm font-bold transition-opacity hover:opacity-100 flex items-center gap-2">
            جميع الحقوق محفوظة لوكالة <Link href="https://zaytoon.site" className="text-[#3D4F1E] font-black border-b border-[#3D4F1E]/20 hover:border-[#3D4F1E] transition-all pb-0.5">زيتون</Link> ❤️ © 2026
          </p>
        </div>
      </footer>
    </div>
  );
}
