import React, { Suspense, lazy } from 'react';
import profilePic from '../assets/images/profile-picture.webp';
import { Button } from '../components/common/Button';
import {
  AnimatedContent,
  FadeContent,
  GradientText,
  Magnet,
  SplitText,
  TiltedCard,
} from '../components/animations';
import { RESUME_URL } from '../constants';
import { usePortfolioContent } from '../hooks/usePortfolioContent';
import { isSafeMediaUrl, resolveMediaImageUrl } from '../utils/mediaHelpers';
import { resolveResumeSources } from '../utils/resumeDrive';
import './Hero.css';

const Aurora = lazy(() => import('../components/animations/Aurora'));
const DriftCarExperience = lazy(() => import('../components/hero/DriftCarExperience'));

export function Hero() {
  const { profile, resume, isLoading } = usePortfolioContent();
  const resolvedProfileImg = isSafeMediaUrl(profile.profileImage)
    ? resolveMediaImageUrl(profile.profileImage)
    : profilePic;
  const resumeSource = resume?.sourceUrl || RESUME_URL;
  const downloadHref =
    resume?.downloadUrl || resolveResumeSources(resumeSource).downloadUrl || resumeSource;

  return (
    <section id="home" className="hero-section">
      <Suspense fallback={<div className="rb-aurora-bg" aria-hidden="true" />}>
        <Aurora amplitude={0.85} speed={0.75} />
      </Suspense>

      <Suspense fallback={null}>
        <DriftCarExperience />
      </Suspense>

      <div className="hero-container container">
        <div className="hero-content">
          <span className="hero-greeting">{profile.heroGreeting || 'Welcome to my portfolio'}</span>
          <h1 className="hero-title">
            Hi, I&apos;m{' '}
            <GradientText className="highlight hero-name-gradient">
              {profile.fullName || 'Vishal Jatav'}
            </GradientText>
          </h1>
          <SplitText
            as="h2"
            text={profile.professionalTitle || 'A Creative Web Developer'}
            className="hero-subtitle"
            delay={24}
          />
          <FadeContent blur duration={0.6} delay={0.12}>
            <p className="hero-description">
              {profile.shortIntroduction ||
                'Specialized in building exceptional and accessible digital experiences, with a focus on developing responsive full-stack web applications.'}
            </p>
          </FadeContent>

          <div className="hero-cta">
            <Magnet padding={52} magnetStrength={4}>
              <Button variant="primary" animation="magnetic-gold" to="/projects" withArrow>
                View My Work
              </Button>
            </Magnet>
            {!isLoading && resume?.isVisible !== false && (
              <Magnet padding={52} magnetStrength={4}>
                <Button
                  variant="secondary"
                  animation="magnetic-gold"
                  href={downloadHref}
                  download={resume?.filename || 'Vishal_Resume.pdf'}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Download CV
                </Button>
              </Magnet>
            )}
          </div>
        </div>

        <div className="hero-image-wrapper">
          <AnimatedContent distance={24} delay={0.1}>
            <TiltedCard rotateAmplitude={6} scaleOnHover={1.03}>
              <div className="hero-portrait-frame">
                <img
                  src={resolvedProfileImg}
                  alt={`${profile.fullName || 'Vishal Jatav'} - Profile`}
                  width={640}
                  height={640}
                  decoding="async"
                  fetchPriority="high"
                  className="hero-profile-img"
                />
              </div>
            </TiltedCard>
          </AnimatedContent>
        </div>
      </div>
    </section>
  );
}

export default Hero;
