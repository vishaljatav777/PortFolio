import {
  FaAward,
  FaBriefcase,
  FaCode,
  FaFileAlt,
  FaFolderOpen,
  FaGraduationCap,
  FaInbox,
  FaQuestionCircle,
  FaShieldAlt,
  FaTachometerAlt,
  FaUserTie,
} from 'react-icons/fa';

export const ADMIN_SECTIONS = [
  { id: 'overview', label: 'Overview', icon: FaTachometerAlt },
  { id: 'profile', label: 'Profile & Bio', icon: FaUserTie },
  { id: 'projects', label: 'Projects', icon: FaFolderOpen },
  { id: 'skills', label: 'Skills', icon: FaCode },
  { id: 'education', label: 'Education', icon: FaGraduationCap },
  { id: 'experience', label: 'Experience', icon: FaBriefcase },
  { id: 'achievements', label: 'Achievements', icon: FaAward },
  { id: 'faqs', label: 'FAQs', icon: FaQuestionCircle },
  { id: 'resume', label: 'Resume', icon: FaFileAlt },
  { id: 'inbox', label: 'Inbox & Ratings', icon: FaInbox },
  { id: 'security', label: 'Security', icon: FaShieldAlt },
];
