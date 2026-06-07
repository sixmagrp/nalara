"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { motion } from "framer-motion";

interface WelcomeCardProps {
  icon: string;
  title: string;
  description: string;
  cta?: {
    label: string;
    href: string;
    onClick?: () => void;
  };
  secondary?: {
    label: string;
    onClick: () => void;
  };
}

export default function WelcomeCard({
  icon,
  title,
  description,
  cta,
  secondary,
}: WelcomeCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="bg-white dark:bg-gray-800 rounded-2xl p-8 text-center space-y-6 min-h-[400px] flex flex-col items-center justify-center"
    >
      {/* Icon */}
      <div className="text-6xl">{icon}</div>

      {/* Title & Description */}
      <div className="space-y-3">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          {title}
        </h2>
        <p className="text-gray-600 dark:text-gray-400 text-base leading-relaxed">
          {description}
        </p>
      </div>

      {/* Buttons */}
      <div className="flex flex-col gap-3 w-full pt-4">
        {cta && (
          <Link href={cta.href} className="w-full">
            <Button
              className="w-full bg-green-600 hover:bg-green-700 text-white"
              onClick={() => {
                cta.onClick?.();
              }}
            >
              {cta.label}
            </Button>
          </Link>
        )}
        {secondary && (
          <Button
            variant="outline"
            className="w-full"
            onClick={secondary.onClick}
          >
            {secondary.label}
          </Button>
        )}
      </div>
    </motion.div>
  );
}
