import { Domain, ManagementDomain } from "./types";

export const domainToName: { [key in Domain]: string } = {
  web: "Web",
  python: "Python",
  ml: "Machine Learning",
  design: "Design",
  video_editing: "Video Editing",
  management:'Management',
};

export const domainToTaskLink: { [key in Domain]: string } = {
  web: "/pdfs/Web.pdf",
  python: "/pdfs/Python.pdf",
  ml: "/pdfs/Ml.pdf",
  design: "/pdfs/Design.pdf",
  video_editing: "/pdfs/Editorial_Task.pdf",
  management: "/pdfs/Management.pdf",
};

export const managementDomainToTagColorScheme: {
  [key in ManagementDomain]: string;
} = {
  management: "red",
};