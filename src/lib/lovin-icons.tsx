import {
  Instagram,
  Twitter,
  Youtube,
  Music,
  Coffee,
  Mail,
  Link as LinkIcon,
  Heart,
  Globe,
  Github,
  Facebook,
  Linkedin,
} from "lucide-react";
import type { IconName } from "./lovin-config";

export const ICONS: Record<IconName, React.ComponentType<{ className?: string }>> = {
  Instagram,
  Twitter,
  Youtube,
  Music,
  Coffee,
  Mail,
  Link: LinkIcon,
  Heart,
  Globe,
  Github,
  Facebook,
  Linkedin,
};

export const ICON_NAMES: IconName[] = [
  "Instagram",
  "Twitter",
  "Youtube",
  "Music",
  "Coffee",
  "Mail",
  "Link",
  "Heart",
  "Globe",
  "Github",
  "Facebook",
  "Linkedin",
];
