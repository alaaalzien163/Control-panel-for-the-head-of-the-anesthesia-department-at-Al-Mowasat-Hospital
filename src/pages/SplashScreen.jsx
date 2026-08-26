import React from 'react';
import { motion } from 'framer-motion';
import { Stethoscope } from 'lucide-react';

const SplashScreen = () => {
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#E9F3ED] dark:bg-gray-900">
            <div className="text-center">
                {/* أنيمشن اللوجو: تكبير وتصغير مع دوران خفيف */}
                <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1.2, opacity: 1 }}
                    transition={{
                        duration: 0.8,
                        repeat: Infinity,
                        repeatType: "reverse",
                        ease: "easeInOut"
                    }}
                    className="bg-white dark:bg-gray-800 p-6 rounded-full shadow-2xl mb-6 inline-block"
                >
                    <Stethoscope size={60} className="text-[#5D8E74] dark:text-green-400" />
                </motion.div>

                {/* أنيمشن النص: ظهور من الأسفل للأعلى */}
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.5, duration: 0.5 }}
                >
                    <h1 className="text-[#3D4B63] dark:text-gray-100 text-2xl font-bold tracking-widest">
                        ANESTHESIA GATE
                    </h1>
                </motion.div>

                {/* شريط التحميل السفلي */}
                <div className="mt-8 w-48 h-1 bg-[#4a735d] dark:bg-gray-700 rounded-full overflow-hidden mx-auto">
                    <motion.div
                        initial={{ x: "-100%" }}
                        animate={{ x: "100%" }}
                        transition={{
                            duration: 1.5,
                            repeat: Infinity,
                            ease: "linear"
                        }}
                        className="w-full h-full bg-white dark:bg-green-500 opacity-50"
                    />
                </div>
            </div>
        </div>
    );
};

export default SplashScreen;