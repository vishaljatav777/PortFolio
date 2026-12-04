import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  SplitText,
  BlurText,
  GradientText,
  ScrollReveal,
  CountUp,
  DecryptedText,
  GlitchText,
  TrueFocus,
  AnimatedContent,
  FadeContent,
  Magnet,
  ClickSpark,
  GlareHover,
  TiltedCard,
  SpotlightCard,
  ElectricBorder,
  PixelTransition,
  LogoLoop,
  Stepper,
  Step,
  AnimatedList,
  Masonry,
  MagicBento,
  MagicBentoCard,
  ChromaGrid,
  Aurora,
  Particles,
  LetterGlitch,
  DarkVeil,
  GridScan,
  LightRays,
} from '../components/animations';

describe('Phase 2 Animation Foundation Wrappers', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('preserves accessible text and roles across text animation wrappers', () => {
    render(
      <div>
        <SplitText as="h1" text="Vishal Jatav" />
        <BlurText text="Full-Stack Web Developer" />
        <GradientText>Creative Engineering</GradientText>
        <DecryptedText text="Verified Code" />
        <GlitchText>500</GlitchText>
        <TrueFocus sentence="React Node MongoDB" />
        <CountUp to={42} suffix="+" />
      </div>
    );

    expect(screen.getByRole('heading', { name: 'Vishal Jatav' })).toBeInTheDocument();
    expect(screen.getByLabelText('Full-Stack Web Developer')).toBeInTheDocument();
    expect(screen.getByText('Creative Engineering')).toBeInTheDocument();
    expect(screen.getByLabelText('Verified Code')).toBeInTheDocument();
    expect(screen.getByText('500')).toBeInTheDocument();
    expect(screen.getByLabelText('React Node MongoDB')).toBeInTheDocument();
  });

  it('respects prefers-reduced-motion immediately without dropping content', () => {
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    render(
      <div>
        <SplitText as="h2" text="Static Heading" />
        <CountUp to={18} />
        <AnimatedContent>
          <p>Static Content</p>
        </AnimatedContent>
        <FadeContent>
          <p>Static Fade</p>
        </FadeContent>
        <ScrollReveal>
          <p>Static Reveal</p>
        </ScrollReveal>
      </div>
    );

    expect(screen.getByRole('heading', { name: 'Static Heading' })).toBeInTheDocument();
    expect(screen.getByText('18')).toBeInTheDocument();
    expect(screen.getByText('Static Content')).toBeInTheDocument();
    expect(screen.getByText('Static Fade')).toBeInTheDocument();
    expect(screen.getByText('Static Reveal')).toBeInTheDocument();
  });

  it('renders interactive cards, Stepper navigation, LogoLoop, layouts, and WebGL fallbacks safely', () => {
    render(
      <div>
        <Magnet>
          <button type="button">Magnetic CTA</button>
        </Magnet>
        <ClickSpark>
          <button type="button">Spark Button</button>
        </ClickSpark>
        <GlareHover>Card 1</GlareHover>
        <TiltedCard>Card 2</TiltedCard>
        <SpotlightCard>Card 3</SpotlightCard>
        <ElectricBorder>Card 4</ElectricBorder>
        <PixelTransition firstContent={<span>Default</span>} secondContent={<span>Preview</span>} />
        <LogoLoop logos={[{ id: 'react', node: <span>React</span> }]} />
        <MagicBento>
          <MagicBentoCard>Bento Item</MagicBentoCard>
        </MagicBento>
        <ChromaGrid>
          <div>Chroma Item</div>
        </ChromaGrid>
        <Masonry items={[{ id: 'm1', title: 'Masonry Item' }]} renderItem={(it) => <span>{it.title}</span>} />
        <AnimatedList items={[{ id: 'a1', title: 'List Item' }]} renderItem={(it) => <span>{it.title}</span>} />
        <Stepper stepLabels={['MCA', 'BSc']}>
          <Step>MCA Details</Step>
          <Step>BSc Details</Step>
        </Stepper>
        <Aurora />
        <Particles />
        <LetterGlitch />
        <DarkVeil />
        <GridScan />
        <LightRays />
      </div>
    );

    expect(screen.getByRole('button', { name: 'Magnetic CTA' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Spark Button' })).toBeInTheDocument();
    expect(screen.getByText('Bento Item')).toBeInTheDocument();
    expect(screen.getByText('Masonry Item')).toBeInTheDocument();
    expect(screen.getByText('List Item')).toBeInTheDocument();

    expect(screen.getByText('MCA Details')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /BSc/i }));
    expect(screen.getByText('BSc Details')).toBeInTheDocument();
  });
});
