import {
  FaAward,
  FaCertificate,
  FaCode,
  FaCoins,
  FaCss3Alt,
  FaDocker,
  FaGitAlt,
  FaGithub,
  FaGlobe,
  FaHtml5,
  FaJava,
  FaJsSquare,
  FaLinkedin,
  FaNodeJs,
  FaReact,
  FaTwitter,
} from 'react-icons/fa';
import { DiMongodb } from 'react-icons/di';
import { SiC, SiExpress, SiMysql, SiTailwindcss, SiTypescript } from 'react-icons/si';
import { BsCodeSlash, BsDiagram3 } from 'react-icons/bs';
import { AiOutlineApartment } from 'react-icons/ai';

/**
 * Deterministic lookup from serializable iconKey strings stored in MongoDB
 * to bundled React icon components. Avoids unsafe dynamic code or eval.
 */
export const ICON_REGISTRY = {
  c: SiC,
  java: FaJava,
  js: FaJsSquare,
  typescript: SiTypescript,
  html: FaHtml5,
  css: FaCss3Alt,
  tailwind: SiTailwindcss,
  react: FaReact,
  node: FaNodeJs,
  express: SiExpress,
  mongo: DiMongodb,
  mysql: SiMysql,
  git: FaGitAlt,
  github: FaGithub,
  docker: FaDocker,
  restapi: BsCodeSlash,
  ds: BsDiagram3,
  oop: AiOutlineApartment,
  linkedin: FaLinkedin,
  twitter: FaTwitter,
  globe: FaGlobe,
  certificate: FaCertificate,
  coins: FaCoins,
  award: FaAward,
  code: FaCode,
};

export const AVAILABLE_ICON_KEYS = Object.keys(ICON_REGISTRY);

export function resolveIconComponent(iconKey, fallback = FaCode) {
  if (!iconKey || typeof iconKey !== 'string') return fallback;
  return ICON_REGISTRY[iconKey.trim().toLowerCase()] || fallback;
}
