"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Container } from "@/components/ui/Container";
import { RevealGroup, RevealBlock } from "@/components/motion/RevealBlock";
import { faqs } from "@/lib/faqs";


export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-24 bg-white py-20 md:py-28">
      <Container className="flex flex-col gap-14">
        <SectionHeading
          eyebrow="Häufige Fragen"
          title="Was Geschäftsführer uns am häufigsten fragen"
          align="center"
        />

        <RevealGroup
          className="mx-auto flex w-full max-w-3xl flex-col divide-y divide-tannengruen/10 border-t border-b border-tannengruen/10"
          stagger={0.06}
        >
          {faqs.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <RevealBlock key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left"
                  aria-expanded={isOpen}
                  aria-controls={`faq-${index}`}
                >
                  <span className="text-[15px] font-semibold text-tannengruen md:text-base">
                    {item.q}
                  </span>
                  <motion.span
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-tannengruen/5 text-tannengruen"
                  >
                    +
                  </motion.span>
                </button>
                {/* Immer im HTML (nur zugeklappt), damit Google die Antworten lesen kann. */}
                <motion.div
                  id={`faq-${index}`}
                  initial={false}
                  animate={isOpen ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                  inert={!isOpen}
                >
                  <p className="pb-6 text-[15px] leading-relaxed text-text/80">{item.a}</p>
                </motion.div>
              </RevealBlock>
            );
          })}
        </RevealGroup>
      </Container>
    </section>
  );
}
