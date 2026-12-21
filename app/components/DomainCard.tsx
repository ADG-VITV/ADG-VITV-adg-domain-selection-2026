"use client";

import { Domain } from "@/lib/types";
import { Box, Flex, Icon, Link as ChakraLink, Text } from "@chakra-ui/react";
import { IconType } from "react-icons";
import { motion } from "framer-motion";
import Link from "next/link";
import { MouseEvent, useEffect, useRef } from "react";
import { FaLock } from "react-icons/fa";

export interface DomainInfo {
  icon: IconType;
  label: Domain;
  tech: string;
  color: string;
}

interface DomainCardProps extends DomainInfo {
  index: number;
  isLocked: boolean;
  isSubmitted: boolean;
  setHovered: (label: Domain | null) => void;
  isHovered: boolean;
}

const MotionBox = motion(Box);
const MAX_MAGNETIC_OFFSET = 4;

export const DomainCard = ({
  icon: IconComponent,
  label,
  tech,
  index,
  isLocked,
  isSubmitted,
  setHovered,
  isHovered,
  color,
}: DomainCardProps) => {
  const gradientColors = color.split(",")[1].split(")")[0].trim().split(" ");
  const startColor = gradientColors[0];
  const endColor = gradientColors[1];
  const cardWrapRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const interactiveEffectEnabledRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateCapability = () => {
      interactiveEffectEnabledRef.current =
        finePointer.matches && !reducedMotion.matches;
      if (!interactiveEffectEnabledRef.current && cardWrapRef.current) {
        cardWrapRef.current.style.setProperty("--mag-x", "0px");
        cardWrapRef.current.style.setProperty("--mag-y", "0px");
      }
    };

    updateCapability();
    finePointer.addEventListener("change", updateCapability);
    reducedMotion.addEventListener("change", updateCapability);

    return () => {
      finePointer.removeEventListener("change", updateCapability);
      reducedMotion.removeEventListener("change", updateCapability);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (isLocked || !interactiveEffectEnabledRef.current || !cardWrapRef.current) {
      return;
    }

    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    const { clientX, clientY } = event;
    rafRef.current = window.requestAnimationFrame(() => {
      const element = cardWrapRef.current;
      if (!element) return;

      const rect = element.getBoundingClientRect();
      const relX = clientX - rect.left;
      const relY = clientY - rect.top;
      element.style.setProperty("--card-mouse-x", `${relX}px`);
      element.style.setProperty("--card-mouse-y", `${relY}px`);

      const normX = (relX / rect.width - 0.5) * 2;
      const normY = (relY / rect.height - 0.5) * 2;
      const magX = Math.max(-MAX_MAGNETIC_OFFSET, Math.min(MAX_MAGNETIC_OFFSET, normX * MAX_MAGNETIC_OFFSET));
      const magY = Math.max(-MAX_MAGNETIC_OFFSET, Math.min(MAX_MAGNETIC_OFFSET, normY * MAX_MAGNETIC_OFFSET));

      element.style.setProperty("--mag-x", `${magX.toFixed(2)}px`);
      element.style.setProperty("--mag-y", `${magY.toFixed(2)}px`);
      rafRef.current = null;
    });
  };

  const handleMouseLeave = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    cardWrapRef.current?.style.setProperty("--mag-x", "0px");
    cardWrapRef.current?.style.setProperty("--mag-y", "0px");
  };

  const card = (
    <Flex
      direction="column"
      align="center"
      justify="center"
      w="48"
      h="48"
      bg={isHovered && !isLocked ? "rgba(255, 255, 255, 0.15)" : "rgba(255, 255, 255, 0.1)"}
      backdropFilter="blur(10px)"
      borderRadius="2xl"
      cursor={isLocked ? "not-allowed" : "pointer"}
      position="relative"
      overflow="hidden"
      border="1px solid"
      borderColor={isHovered && !isLocked ? "rgba(255, 255, 255, 0.2)" : "rgba(255, 255, 255, 0.1)"}
      transition="all 0.3s"
    >
      {!isLocked && (
        <>
          <Box className="adg-domain-card-glow" />
          <Box className="adg-domain-card-border" />
        </>
      )}
      <Box position="relative" mb="4">
        <Box
          as={IconComponent}
          fontSize="5xl"
          color={startColor}
          sx={{
            filter: `drop-shadow(0 0 8px ${startColor}33)`,
            transition: "all 0.3s",
          }}
          transform={isHovered && !isLocked ? "scale(1.1)" : "scale(1)"}
        />
        {isHovered && !isLocked && (
          <Box
            position="absolute"
            top="0"
            left="0"
            as={IconComponent}
            fontSize="5xl"
            sx={{
              animation: "pulse 2s infinite",
              color: endColor,
              opacity: 0.5,
              filter: `blur(8px) drop-shadow(0 0 8px ${endColor}66)`,
            }}
          />
        )}
      </Box>
      <Text color="white" fontSize="xl" fontWeight="600" mb="2" textAlign="center">
        {isSubmitted ? `${label} Submitted` : label}
      </Text>
      <Text
        color="whiteAlpha.700"
        fontSize="sm"
        opacity={isHovered && !isLocked ? 1 : 0}
        transform={isHovered && !isLocked ? "translateY(0)" : "translateY(10px)"}
        transition="all 0.3s"
      >
        {tech}
      </Text>
      {isLocked && (
        <Flex
          position="absolute"
          top="2"
          right="2"
          w="8"
          h="8"
          align="center"
          justify="center"
          borderRadius="full"
          bg="purple.700"
          border="2px solid"
          borderColor="purple.300"
          boxShadow="0 0 12px rgba(124, 58, 237, 0.5)"
          aria-label="Locked after submission"
        >
          <Icon as={FaLock} color="white" boxSize="3.5" />
        </Flex>
      )}
    </Flex>
  );

  return (
    <div
      ref={cardWrapRef}
      className="adg-domain-card-wrap"
      data-card-active={isLocked ? "false" : "true"}
      data-cursor={isLocked ? undefined : "card"}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <MotionBox
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: index * 0.1 }}
        whileHover={{ scale: isLocked ? 1 : 1.05 }}
        whileTap={{ scale: isLocked ? 1 : 0.95 }}
        onHoverStart={() => setHovered(isLocked ? null : label)}
        onHoverEnd={() => setHovered(null)}
      >
        {isLocked ? (
          <Box aria-disabled="true" cursor="not-allowed">
            {card}
          </Box>
        ) : (
          <Link
            href={`/dashboard/${label.toLowerCase().replace(/\s+/g, "_")}`}
            passHref
            legacyBehavior
          >
            <ChakraLink _hover={{ textDecoration: "none" }}>{card}</ChakraLink>
          </Link>
        )}
      </MotionBox>
    </div>
  );
};
