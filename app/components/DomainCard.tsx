"use client";
import { Domain } from "@/lib/types";
import { Box, Flex, Link as ChakraLink, Text } from "@chakra-ui/react";
import { IconType } from "react-icons";
import { motion } from "framer-motion";
import Link from "next/link";
import { MouseEvent, useEffect, useRef } from "react";

export interface DomainInfo {
  icon: IconType;
  label: Domain;
  tech: string;
  color: string;
}

interface DomainCardProps extends DomainInfo {
  index: number;
  isGrayed: Boolean;
  setHovered: (label: Domain | null) => void;
  isHovered: Boolean;
}

const MotionBox = motion(Box);

const toLowerCaseLabel = (label: Domain) => label.toLowerCase();

const MAX_MAGNETIC_OFFSET = 4;

export const DomainCard = ({
  icon: IconComponent,
  label,
  tech,
  index,
  isGrayed,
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
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (isGrayed || !interactiveEffectEnabledRef.current || !cardWrapRef.current) {
      return;
    }

    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
    }

    rafRef.current = window.requestAnimationFrame(() => {
      const el = cardWrapRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const relX = clientX - rect.left;
      const relY = clientY - rect.top;

      el.style.setProperty("--card-mouse-x", `${relX}px`);
      el.style.setProperty("--card-mouse-y", `${relY}px`);

      const normX = (relX / rect.width - 0.5) * 2;
      const normY = (relY / rect.height - 0.5) * 2;
      const magX = Math.max(-MAX_MAGNETIC_OFFSET, Math.min(MAX_MAGNETIC_OFFSET, normX * MAX_MAGNETIC_OFFSET));
      const magY = Math.max(-MAX_MAGNETIC_OFFSET, Math.min(MAX_MAGNETIC_OFFSET, normY * MAX_MAGNETIC_OFFSET));

      el.style.setProperty("--mag-x", `${magX.toFixed(2)}px`);
      el.style.setProperty("--mag-y", `${magY.toFixed(2)}px`);
      rafRef.current = null;
    });
  };

  const handleMouseLeave = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (cardWrapRef.current) {
      cardWrapRef.current.style.setProperty("--mag-x", "0px");
      cardWrapRef.current.style.setProperty("--mag-y", "0px");
    }
  };

  return (
    <div
      ref={cardWrapRef}
      className="adg-domain-card-wrap"
      data-card-active={isGrayed ? "false" : "true"}
      data-cursor={isGrayed ? undefined : "card"}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <MotionBox
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: index * 0.1 }}
        whileHover={{ scale: isGrayed ? 1 : 1.05 }}
        whileTap={{ scale: isGrayed ? 1 : 0.95 }}
        onHoverStart={() => setHovered(isGrayed ? null : label)}
        onHoverEnd={() => setHovered(null)}
      >
        <Link
          href={`/dashboard/${toLowerCaseLabel(label)}`}
          passHref
          legacyBehavior
        >
          <ChakraLink
            _hover={{ textDecoration: "none" }}
            pointerEvents={isGrayed ? "none" : "auto"}
          >
            <Flex
              direction="column"
              align="center"
              justify="center"
              w="40"
              h="40"
              bg={
                isHovered
                  ? "rgba(255, 255, 255, 0.14)"
                  : "rgba(255, 255, 255, 0.08)"
              }
              backdropFilter="blur(10px)"
              borderRadius="2xl"
              cursor={isGrayed ? "not-allowed" : "pointer"}
              position="relative"
              overflow="hidden"
              border="1px solid"
              borderColor={
                isHovered
                  ? "rgba(255, 255, 255, 0.2)"
                  : "rgba(255, 255, 255, 0.1)"
              }
              opacity={isGrayed ? 0.3 : 1}
              filter={isGrayed ? "grayscale(100%) brightness(0.7)" : "none"}
              transition="all 0.3s"
            >
              {!isGrayed && (
                <>
                  <Box className="adg-domain-card-glow" />
                  <Box className="adg-domain-card-border" />
                </>
              )}

              <Box position="relative" mb="4">
                <Box
                  as={IconComponent}
                  fontSize="5xl"
                  color={isGrayed ? "gray.500" : startColor}
                  sx={{
                    filter: isGrayed
                      ? "grayscale(100%) brightness(0.8)"
                      : `drop-shadow(0 0 8px ${startColor}33)`,
                    transition: "all 0.3s",
                  }}
                  transform={isHovered && !isGrayed ? "scale(1.1)" : "scale(1)"}
                />
                {isHovered && !isGrayed && (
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

              <Text
                color={isGrayed ? "gray.400" : "white"}
                fontSize="xl"
                fontWeight="600"
                mb="2"
                textAlign="center"
              >
                {isGrayed ? label + " Submitted" : label}
              </Text>

              <Text
                color={isGrayed ? "gray.500" : "whiteAlpha.700"}
                fontSize="sm"
                opacity={isHovered && !isGrayed ? 1 : 0}
                transform={
                  isHovered && !isGrayed ? "translateY(0)" : "translateY(10px)"
                }
                transition="all 0.3s"
              >
                {tech}
              </Text>
            </Flex>
          </ChakraLink>
        </Link>
      </MotionBox>
    </div>
  );
};
