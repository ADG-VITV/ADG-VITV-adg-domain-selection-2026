"use client";

import Loader from "@/app/components/Loader";
import NavBar from "@/app/components/NavBar";
import { UserAuth } from "@/app/context/AuthContext";
import {
  getSubmittedTechnicalDomains,
  getSubmittedManagementDomains,
  submitAssignmentLink,
} from "@/lib/functions";
import { Domain, IAssignmentProject } from "@/lib/types";
import {
  Badge,
  Box,
  Button,
  Divider,
  FormControl,
  FormErrorMessage,
  FormLabel,
  Flex,
  Heading,
  HStack,
  Icon,
  Input,
  ListItem,
  OrderedList,
  Text,
  Textarea,
  Tooltip,
  VStack,
  useToast,
} from "@chakra-ui/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FaCheckCircle, FaExclamationTriangle, FaGithub, FaGoogleDrive, FaInfoCircle, FaLink } from "react-icons/fa";
import { motion } from "framer-motion";

const MotionBox = motion(Box);
const MAX_DESCRIPTION_WORDS = 60;

const countWords = (value: string) =>
  value.trim().length === 0 ? 0 : value.trim().split(/\s+/).length;

const getSubmissionPlatform = (domain: Domain) =>
  domain === Domain.design || domain === Domain.video_editing
    ? "Google Drive"
    : "GitHub";

export default function DomainPage({ params }: { params: { domain: string } }) {
  const { user } = UserAuth();
  const router = useRouter();
  const toast = useToast();
  const domain = decodeURIComponent(params.domain)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_") as Domain;
  const isManagement = domain === Domain.management;
  const platform = getSubmissionPlatform(domain);
  const isWordLimited = [Domain.web, Domain.python, Domain.ml].includes(domain);
  const [assignmentLink, setAssignmentLink] = useState("");
  const [projects, setProjects] = useState<IAssignmentProject[]>([
    { link: "", description: "", toolsUsed: "" },
    { link: "", description: "", toolsUsed: "" },
  ]);
  const [domainsToBeGrayed, setDomainsToBeGrayed] = useState<Domain[] | "loading">("loading");
  const [submitLoading, setSubmitLoading] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (user === null) {
      router.push("/");
      return;
    }
    if (user === "loading") return;

    let active = true;
    const fetchSubmissions = async () => {
      const technicalDomains = await getSubmittedTechnicalDomains(user);
      const managementDomains = await getSubmittedManagementDomains(user);
      if (active) setDomainsToBeGrayed([...technicalDomains, ...managementDomains]);
    };
    fetchSubmissions();

    return () => {
      active = false;
    };
  }, [user, router]);

  useEffect(() => {
    if (!Object.values(Domain).includes(domain)) {
      router.push("/dashboard");
      return;
    }
    if (domainsToBeGrayed !== "loading" && domainsToBeGrayed.length > 0) {
      toast({
        title: "Application Already Submitted",
        description: "You can submit an application for one domain only.",
        status: "warning",
        duration: 5000,
        isClosable: true,
        position: "top",
      });
      router.push("/dashboard");
    }
  }, [domainsToBeGrayed, domain, router, toast]);

  const updateProject = (
    index: number,
    field: keyof IAssignmentProject,
    value: string
  ) => {
    setProjects((currentProjects) =>
      currentProjects.map((project, projectIndex) =>
        projectIndex === index ? { ...project, [field]: value } : project
      )
    );
    setFormError("");
  };

  const handleSubmit = async () => {
    if (domainsToBeGrayed !== "loading" && domainsToBeGrayed.length > 0) {
      toast({
        title: "Application Already Submitted",
        description: "You can submit an application for one domain only.",
        status: "warning",
        duration: 5000,
        isClosable: true,
        position: "top",
      });
      router.push("/dashboard");
      return;
    }
    if (user === null || user === "loading") return;

    if (isManagement) {
      if (!assignmentLink.trim()) {
        setFormError(`${platform} link is required.`);
        return;
      }
    } else {
      for (let index = 0; index < projects.length; index += 1) {
        const project = projects[index];
        if (!project.link.trim() || !project.description.trim() || !project.toolsUsed.trim()) {
          setFormError(`Complete the link, description, and tools used for Project ${index + 1}.`);
          return;
        }
        try {
          new URL(project.link);
        } catch {
          setFormError(`Enter a valid ${platform} URL for Project ${index + 1}.`);
          return;
        }
        if (isWordLimited && countWords(project.description) > MAX_DESCRIPTION_WORDS) {
          setFormError(`Project ${index + 1} description must be ${MAX_DESCRIPTION_WORDS} words or fewer.`);
          return;
        }
      }
      if (projects[0].link.trim() === projects[1].link.trim()) {
        setFormError("Please provide a different link for each project.");
        return;
      }
    }

    setFormError("");
    setSubmitLoading(true);
    try {
      const result = await submitAssignmentLink(
        user,
        domain,
        isManagement ? assignmentLink.trim() : projects
      );

      if (result === "closed") {
        toast({
          title: "Submission Closed",
          description: "The submission deadline has passed.",
          status: "error",
          duration: 5000,
          isClosable: true,
          position: "top",
        });
        return;
      }
      if (result === "already_submitted") {
        toast({
          title: "Application Already Submitted",
          description: "Only one domain application is allowed.",
          status: "warning",
          duration: 5000,
          isClosable: true,
          position: "top",
        });
        router.push("/dashboard");
        return;
      }

      toast({
        title: "Submission Successful",
        description: `Your ${domain.replace("_", " ")} application has been submitted.`,
        status: "success",
        duration: 5000,
        isClosable: true,
        position: "top",
      });
      router.push("/dashboard");
    } catch (error) {
      console.error("Submission failed:", error);
      toast({
        title: "Submission Failed",
        description: "There was an error submitting your application. Please try again.",
        status: "error",
        duration: 5000,
        isClosable: true,
        position: "top",
      });
    } finally {
      setSubmitLoading(false);
    }
  };

  if (user === "loading" || user === null || domainsToBeGrayed === "loading") {
    return <Loader />;
  }

  const submitted = domainsToBeGrayed.length > 0;
  if (submitted || !Object.values(Domain).includes(domain)) return <Loader />;

  return (
    <Box minH="100vh" data-bg="ambient" bg="transparent" position="relative">
      <NavBar />
      <MotionBox
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        w="full"
        maxW={isManagement ? "1400px" : "960px"}
        px={{ base: 4, sm: 6, lg: 8 }}
        py={{ base: 6, lg: 10 }}
        mx="auto"
      >
        {isManagement ? (
          <Flex direction={{ base: "column", lg: "row" }} align="stretch" gap={{ base: 4, lg: 8 }}>
            <VStack
              flex="1"
              minW={0}
              align="stretch"
              spacing={6}
              bg="rgba(13, 16, 27, 0.88)"
              p={{ base: 5, md: 8 }}
              borderRadius="2xl"
              border="1px solid"
              borderColor="whiteAlpha.200"
              backdropFilter="blur(16px)"
              boxShadow="0 4px 30px rgba(0, 0, 0, 0.3)"
            >
              <HStack flexWrap="wrap" spacing={3}>
                <Badge colorScheme="green" px={3} py={1} borderRadius="full">Management</Badge>
                <Heading color="white" size="lg">Management Task</Heading>
              </HStack>
              <Divider borderColor="whiteAlpha.300" />
              <Box>
                <Heading size="sm" color="whiteAlpha.900" mb={3}>Submission Guidelines</Heading>
                <OrderedList color="whiteAlpha.800" spacing={3} pl={4}>
                  <ListItem>Review the management task carefully and complete its requirements.</ListItem>
                  <ListItem>Upload your solution to Google Drive and paste the link below.</ListItem>
                  <ListItem>Write your name and registration number in the document provided in your Google Drive link. Without these details, we will be unable to evaluate your submission.</ListItem>
                  <ListItem>Make sure the link is accessible to evaluators. Only one submission is allowed.</ListItem>
                  <ListItem>Use of AI is strictly prohibited.</ListItem>
                </OrderedList>
              </Box>
              <FormControl isInvalid={Boolean(formError)} isRequired>
                <FormLabel color="whiteAlpha.900">
                  <HStack spacing={2}>
                    <Icon as={FaGoogleDrive} />
                    <Text>Google Drive Link</Text>
                    <Tooltip label="Make sure the link is accessible to evaluators." placement="top">
                      <Box as="span" cursor="help"><Icon as={FaInfoCircle} color="whiteAlpha.600" /></Box>
                    </Tooltip>
                  </HStack>
                </FormLabel>
                <Input
                  value={assignmentLink}
                  onChange={(event) => {
                    setAssignmentLink(event.target.value);
                    setFormError("");
                  }}
                  color="white"
                />
                <FormErrorMessage>{formError}</FormErrorMessage>
              </FormControl>
              <Button
                leftIcon={submitLoading ? undefined : <FaLink />}
                colorScheme="purple"
                isLoading={submitLoading}
                loadingText="Submitting..."
                onClick={handleSubmit}
                size="lg"
                w="full"
                borderRadius="xl"
                fontWeight="bold"
              >
                Submit Solution
              </Button>
            </VStack>
            <Box
              flex="1.2"
              minW={0}
              minH="650px"
              bg="rgba(13, 16, 27, 0.8)"
              borderRadius="2xl"
              border="1px solid"
              borderColor="whiteAlpha.200"
              overflow="hidden"
              backdropFilter="blur(16px)"
              boxShadow="0 4px 30px rgba(0, 0, 0, 0.3)"
            >
              <Flex
                py={3}
                px={5}
                bg="rgba(0, 0, 0, 0.5)"
                align="center"
                justify="space-between"
              >
                <Text color="white" fontWeight="medium">Task Description</Text>
                <HStack>
                  <Icon as={FaCheckCircle} color="green.400" />
                  <Text color="green.400" fontSize="sm">View</Text>
                </HStack>
              </Flex>
              <iframe
                title="Management task description"
                src="/pdfs/Management.pdf"
                width="100%"
                height="650"
                style={{ border: "none" }}
              />
            </Box>
          </Flex>
        ) : (
          <VStack
            w="full"
            align="stretch"
            spacing={6}
            bg="rgba(13, 16, 27, 0.88)"
            p={{ base: 5, md: 8 }}
            borderRadius="2xl"
            border="1px solid"
            borderColor="whiteAlpha.200"
            backdropFilter="blur(16px)"
            boxShadow="0 4px 30px rgba(0, 0, 0, 0.3)"
          >
            <HStack flexWrap="wrap" spacing={3}>
              <Badge colorScheme="purple" px={3} py={1} borderRadius="full">Technical</Badge>
              <Heading color="white" size="lg">
                {domain === Domain.ml ? "Machine Learning" : domain.replace("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase())} Task
              </Heading>
            </HStack>
            <Divider borderColor="whiteAlpha.300" />
            <Box>
              <Heading size="sm" color="whiteAlpha.900" mb={3}>Submission Guidelines</Heading>
              <OrderedList color="whiteAlpha.800" spacing={3} pl={4}>
                <ListItem>Submit two completed projects from this domain. Both projects must be from the same domain you selected.</ListItem>
                <ListItem>{`Provide two ${platform} links, one for each project, and make sure evaluators can access them.`}</ListItem>
                <ListItem>
                  {isWordLimited
                    ? "For each project, include a description of up to 60 words and list the technical tools you used."
                    : "For each project, describe what you created and list the tools or techniques you used."}
                </ListItem>
                <ListItem>
                  {isWordLimited
                    ? "Include your name and registration number in the README.md file for each project. Without these details, we will be unable to evaluate your submission."
                    : "Include your name and registration number in a PDF or document in each Google Drive submission. Without these details, we will be unable to evaluate your submission. Set access to anyone with the link so evaluators can view it."}
                </ListItem>
                <ListItem>
                  <HStack spacing={2} align="flex-start">
                    
                    <Text color="yellow.200">Only one domain application can be submitted.</Text>
                  </HStack>
                </ListItem>
              </OrderedList>
            </Box>
            <VStack align="stretch" spacing={6}>
              {projects.map((project, index) => (
                <Box key={index} p={{ base: 4, md: 6 }} border="1px solid" borderColor="whiteAlpha.300" borderRadius="xl">
                  <Heading size="sm" color="white" mb={4}>Project {index + 1}</Heading>
                  <VStack align="stretch" spacing={4}>
                    <FormControl isRequired>
                      <FormLabel color="whiteAlpha.900">
                        <HStack spacing={2}>
                          <Icon as={platform === "GitHub" ? FaGithub : FaGoogleDrive} />
                          <Text>{platform} Link</Text>
                          <Tooltip label={`Paste the ${platform} link for Project ${index + 1} and ensure it is accessible.`} placement="top">
                            <Box as="span" cursor="help"><Icon as={FaInfoCircle} color="whiteAlpha.600" /></Box>
                          </Tooltip>
                        </HStack>
                      </FormLabel>
                      <Input
                        type="url"
                        value={project.link}
                        onChange={(event) => updateProject(index, "link", event.target.value)}
                        color="white"
                      />
                    </FormControl>
                    <FormControl isRequired>
                      <FormLabel color="whiteAlpha.900">
                        Project description {isWordLimited && `(up to ${MAX_DESCRIPTION_WORDS} words)`}
                      </FormLabel>
                      <Textarea
                        value={project.description}
                        onChange={(event) => updateProject(index, "description", event.target.value)}
                        color="white"
                        minH="110px"
                      />
                      {isWordLimited && (
                        <Text color={countWords(project.description) > MAX_DESCRIPTION_WORDS ? "red.300" : "whiteAlpha.600"} fontSize="sm" mt={1}>
                          {countWords(project.description)}/{MAX_DESCRIPTION_WORDS} words
                        </Text>
                      )}
                    </FormControl>
                    <FormControl isRequired>
                      <FormLabel color="whiteAlpha.900">Technical tools used</FormLabel>
                      <Input
                        value={project.toolsUsed}
                        onChange={(event) => updateProject(index, "toolsUsed", event.target.value)}
                        color="white"
                        placeholder="List the tools, frameworks, or techniques used"
                      />
                    </FormControl>
                  </VStack>
                </Box>
              ))}
            </VStack>
            {formError && <Text role="alert" color="red.300">{formError}</Text>}
            <Button
              leftIcon={submitLoading ? undefined : <FaLink />}
              colorScheme="purple"
              isLoading={submitLoading}
              loadingText="Submitting..."
              onClick={handleSubmit}
              size="lg"
              w="full"
              borderRadius="xl"
              fontWeight="bold"
            >
              Submit Application
            </Button>
          </VStack>
        )}
      </MotionBox>
    </Box>
  );
}
