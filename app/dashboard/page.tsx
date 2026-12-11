"use client";

import {
  Flex,
  Heading,
  Box,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import { UserAuth } from "../context/AuthContext";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Loader from "../components/Loader";
import NavBar from "../components/NavBar";
import { Domain } from "@/lib/types";
import { getSubmittedTechnicalDomains, getSubmittedManagementDomains } from "@/lib/functions";
import { User } from "firebase/auth";
import useCheckTest from "../hooks/useCheckTest";
import { motion, AnimatePresence } from "framer-motion";
import { FaHtml5, FaPython } from "react-icons/fa";
import { GiArtificialIntelligence } from "react-icons/gi";
import { SiFigma } from "react-icons/si";
import { MdManageAccounts, MdAnimation } from "react-icons/md";
import { DomainCard, DomainInfo } from "../components/DomainCard";
import Footer from "../components/Footer";

const toLowerCaseLabel = (label: Domain): Domain =>
  label.toLowerCase() as Domain;

const getSubmissions = async (
  user: User,
  setDomainsToBeGrayed: Dispatch<SetStateAction<"loading" | Domain[]>>
) => {
  const technicalDomains = await getSubmittedTechnicalDomains(user);
  const managementDomains = await getSubmittedManagementDomains(user);
  const allSubmittedDomains = [...technicalDomains, ...managementDomains];
  setDomainsToBeGrayed(allSubmittedDomains.map(domain => domain.toLowerCase() as Domain));
};

const MotionBox = motion(Box);

export default function Dashboard() {
  const { user } = UserAuth();
  const router = useRouter();
  const [domainsToBeGrayed, setDomainsToBeGrayed] = useState<
    Domain[] | "loading"
  >("loading");
  const { testStatus } = useCheckTest();
  const [hoveredDomain, setHoveredDomain] = useState<Domain | null>(null);
  // console.log(domainsToBeGrayed);

  const headingColor = useColorModeValue("white", "white");

  useEffect(() => {
    if (user === null) {
      router.push("/");
      return;
    }
    if (user !== "loading") getSubmissions(user, setDomainsToBeGrayed);
  }, [user, router]);

  if (
    user === "loading" ||
    user === null ||
    domainsToBeGrayed === "loading" ||
    testStatus === "loading" ||
    (testStatus !== null && testStatus.isGivingTest)
  ) {
    return <Loader />;
  }
  const domains: DomainInfo[] = [
    {
      icon: FaHtml5,
      label: "Web" as Domain,
      tech: "HTML, CSS, JavaScript and frameworks",
      color: "linear(to-r, #f7b42c, #fc575e)",
    },
    {
      icon: FaPython,
      label: "Python" as Domain,
      tech: "FastAPI, Flask",
      color: "linear(to-r, #00c9ff, #92fe9d)",
    },
    {
      icon: GiArtificialIntelligence,
      label: "ML" as Domain,
      tech: "PyTorch, TensorFlow",
      color: "linear(to-r, #ff7e5f, #feb47b)",
    },
    {
      icon: SiFigma,
      label: "Design" as Domain,
      tech: "UI/UX, Figma",
      color: "linear(to-r, #6a11cb, #2575fc)",
    },
    {
      icon: MdAnimation,
      label: "Video Editing" as Domain,
      tech: "Animation, Video Editing",
      color: "linear(to-r, #6a11cb, #2575fc)",
    },
  ];

  const marketingDomain: DomainInfo[] = [ 
    {
      icon: MdManageAccounts,
      label: "Management" as Domain,
      tech: "Finance, Editorial, Events",
      color: "linear(to-r, #ff6b6b, #ff8e8e)",
    },
  ];

  const hasTechnicalSubmission = domains.some((domain) =>
    domainsToBeGrayed.includes(toLowerCaseLabel(domain.label))
  );

  // Check if any marketing domain is submitted
  const hasMarketingSubmission = marketingDomain.some((domain) =>
    domainsToBeGrayed.includes(toLowerCaseLabel(domain.label))
  );
  return (
    <><Box
      minH="100vh"
      bg="black"
      bgImage="url('/background.png')"
      bgSize="cover"
      bgPosition="center"
      position="relative"
      overflow="hidden"
    >
      <NavBar />

      <Box
        position="relative"
        zIndex="1"
        w="full"
        maxW="1440px"
        mx="auto"
        px={{ base: "4", md: "8" }}
        py={{ base: "8", md: "12" }}
      >
        <MotionBox
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          mb={{ base: "12", md: "16" }}
        >
          <Heading
            color={headingColor}
            fontSize={{ base: "2xl", sm: "3xl", md: "4xl" }}
            fontWeight="bold"
            mb="6"
            textAlign="center"
            lineHeight="short"
            bgGradient="linear(to-r, #fff, #a8b2d1)"
            bgClip="text"
          >
            Step 1 : Choose a Specialization Domain
          </Heading>

          <Text
            color="whiteAlpha.800"
            textAlign="left"
            fontSize={{ base: "sm", md: "md" }}
            maxW="3xl"
            mx="auto"
            mb="6"
          >
            Choose one domain from the Specialization Domains below and complete its
            task. Your submission will only be counted after the task is
            completed and submitted.
          </Text>

          <Flex
            gap="6"
            flexWrap="wrap"
            justifyContent="center"
          >
            <AnimatePresence>
              {domains.map((domain, index) => (
                <DomainCard
                  key={index}
                  {...domain}
                  index={index}
                  isGrayed={domainsToBeGrayed.includes(
                    toLowerCaseLabel(domain.label)
                  )}
                  setHovered={setHoveredDomain}
                  isHovered={hoveredDomain === domain.label}
                />
              ))}
            </AnimatePresence>
          </Flex>
        </MotionBox>

        <MotionBox
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          mb={{ base: "12", md: "16" }}
        >
          <Heading
            color={headingColor}
            fontSize={{ base: "2xl", sm: "3xl", md: "4xl" }}
            fontWeight="bold"
            mb="6"
            textAlign="center"
            lineHeight="short"
            bgGradient="linear(to-r, #fff, #a8b2d1)"
            bgClip="text"
          >
            Step 2 : Complete the Mandatory Management Task
          </Heading>

          <Text
            color="whiteAlpha.800"
            textAlign="left"
            fontSize={{ base: "sm", md: "md" }}
            maxW="3xl"
            mx="auto"
            mb="6"
          >
            The Management task is mandatory. Complete and submit it along
            with one Specialization Domain task for your submissions to count.
          </Text>

          <Text
            textAlign="left"
            fontSize="sm"
            fontWeight="bold"
            color={hasMarketingSubmission ? "green.300" : "orange.300"}
            maxW="3xl"
            mx="auto"
            mb="6"
          >
            Management task status: {hasMarketingSubmission ? "Submitted" : "Required · Not submitted"}
          </Text>

          <Flex
            gap="6"
            flexWrap="wrap"
            justifyContent="center"
          >
            <AnimatePresence>
              {marketingDomain.map((domain, index) => (
                <DomainCard
                  key={domain.label}
                  {...domain}
                  index={index}
                  isGrayed={domainsToBeGrayed.includes(
                    toLowerCaseLabel(domain.label)
                  )}
                  setHovered={setHoveredDomain}
                  isHovered={hoveredDomain === domain.label}
                />
              ))}
            </AnimatePresence>
          </Flex>
        </MotionBox>
      </Box>
    </Box>
    <Footer />
    </>
  );
}
