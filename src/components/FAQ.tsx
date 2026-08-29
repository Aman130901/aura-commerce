import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    id: 1,
    question: "What is your return policy?",
    answer: "We offer 30-day hassle-free returns on all orders. Items must be in their original condition and packaging. A pre-paid insured return shipping label will be provided."
  },
  {
    id: 2,
    question: "How long does shipping take?",
    answer: "Domestic orders typically arrive within 3-5 business days. International shipping generally takes 7-14 business days, depending on customs processing in your region."
  },
  {
    id: 3,
    question: "Do you ship internationally?",
    answer: "Yes, we ship globally to over 100 countries. Complimentary shipping is automatically applied to all qualifying international orders over $150."
  },
  {
    id: 4,
    question: "Are your materials sustainably sourced?",
    answer: "Absolutely. We pride ourselves on precision craft and sustainable design. All of our materials are hand-inspected and responsibly sourced to minimize environmental impact."
  },
  {
    id: 5,
    question: "How secure is your checkout process?",
    answer: "We use a 256-bit SSL encrypted tokenized payment gateway. Your payment information is securely processed and is never stored on our servers."
  }
];

export function FAQ() {
  const [openId, setOpenId] = useState<number | null>(null);

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-neutral-900 dark:text-white mb-4">Frequently Asked Questions</h1>
        <p className="text-neutral-500 dark:text-neutral-400">Everything you need to know about our products, shipping, and returns.</p>
      </div>

      <div className="space-y-4">
        {faqs.map((faq) => {
          const isOpen = openId === faq.id;
          return (
            <div 
              key={faq.id} 
              className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden transition-colors"
            >
              <button
                onClick={() => setOpenId(isOpen ? null : faq.id)}
                className="w-full flex items-center justify-between p-6 text-left focus:outline-none cursor-pointer"
                aria-expanded={isOpen}
              >
                <span className="font-semibold text-neutral-900 dark:text-white">{faq.question}</span>
                <ChevronDown 
                  className={`w-5 h-5 text-neutral-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                />
              </button>
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                  >
                    <div className="px-6 pb-6 text-neutral-500 dark:text-neutral-400 leading-relaxed">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
