import { useNavigate } from 'react-router-dom';
import '../styles/LandingPage.css';

export default function LandingPage() {
  const navigate = useNavigate();

  const features = [
    {
      icon: '🚀',
      title: 'Instant Deployment',
      description: 'Deploy AWS infrastructure in minutes, not hours. Our automated platform handles all the complexity.',
      image: '/images/instant-deployment.svg'
    },
    {
      icon: '🔒',
      title: 'Enterprise Security',
      description: 'Bank-grade encryption, audit logging, and compliance-ready security built into every deployment.',
      image: '/images/security.svg'
    },
    {
      icon: '💰',
      title: 'Cost Optimization',
      description: 'Real-time cost tracking and optimization recommendations to reduce your AWS spending by up to 40%.',
      image: '/images/cost-optimization.svg'
    },
    {
      icon: '📊',
      title: 'Advanced Analytics',
      description: 'Comprehensive dashboards with real-time metrics, performance insights, and resource utilization.',
      image: '/images/analytics.svg'
    },
    {
      icon: '🔄',
      title: 'Infrastructure as Code',
      description: 'Powered by Terraform for reliable, repeatable, and version-controlled infrastructure deployments.',
      image: '/images/infrastructure-code.svg'
    },
    {
      icon: '👥',
      title: 'Team Collaboration',
      description: 'Multi-user support with role-based access control and team workspace management.',
      image: '/images/collaboration.svg'
    }
  ];

  const services = [
    {
      name: 'EC2 Instances',
      description: 'Virtual servers with custom configurations',
      icon: '⚡',
      capabilities: ['Auto-scaling', 'Load balancing', 'Custom AMIs', 'Security groups']
    },
    {
      name: 'S3 Storage',
      description: 'Scalable object storage with versioning',
      icon: '💾',
      capabilities: ['Versioning', 'Encryption', 'Lifecycle policies', 'CDN integration']
    },
    {
      name: 'IAM Management',
      description: 'User and permission management',
      icon: '🔐',
      capabilities: ['User creation', 'Policy management', 'Role assignment', 'MFA support']
    },
    {
      name: 'RDS Databases',
      description: 'Managed relational databases',
      icon: '🗄️',
      capabilities: ['MySQL', 'PostgreSQL', 'Auto backups', 'Read replicas'],
      comingSoon: true
    },
    {
      name: 'Lambda Functions',
      description: 'Serverless compute platform',
      icon: '⚙️',
      capabilities: ['Event-driven', 'Auto-scaling', 'Pay per use', 'Multiple runtimes'],
      comingSoon: true
    },
    {
      name: 'VPC Networks',
      description: 'Isolated cloud networks',
      icon: '🌐',
      capabilities: ['Subnets', 'Route tables', 'NAT gateways', 'VPN connections'],
      comingSoon: true
    }
  ];

  const useCases = [
    {
      title: 'Startups',
      description: 'Launch your MVP quickly without infrastructure headaches',
      benefits: ['Fast deployment', 'Cost-effective', 'Scalable from day one'],
      icon: '🚀'
    },
    {
      title: 'Enterprises',
      description: 'Manage complex multi-account AWS environments',
      benefits: ['Centralized control', 'Compliance ready', 'Team collaboration'],
      icon: '🏢'
    },
    {
      title: 'Developers',
      description: 'Focus on code, not infrastructure management',
      benefits: ['One-click deployments', 'Template library', 'API access'],
      icon: '👨‍💻'
    },
    {
      title: 'DevOps Teams',
      description: 'Streamline infrastructure operations',
      benefits: ['Automation', 'Monitoring', 'CI/CD integration'],
      icon: '🔧'
    }
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'CTO, TechStart Inc',
      content: 'RaDynamics reduced our AWS deployment time from days to minutes. The cost optimization features alone saved us $15,000 monthly.',
      avatar: '👩‍💼',
      rating: 5
    },
    {
      name: 'Michael Chen',
      role: 'DevOps Lead, CloudScale',
      content: 'The best infrastructure automation platform we\'ve used. Template library and analytics are game-changers.',
      avatar: '👨‍💻',
      rating: 5
    },
    {
      name: 'Emily Rodriguez',
      role: 'Founder, DataFlow',
      content: 'As a non-technical founder, RaDynamics made AWS accessible. We launched our entire infrastructure in one afternoon.',
      avatar: '👩‍🚀',
      rating: 5
    }
  ];

  const pricingPlans = [
    {
      name: 'Starter',
      price: '$29',
      period: '/month',
      description: 'Perfect for small projects and startups',
      features: [
        '5 AWS accounts',
        '50 deployments/month',
        'Basic analytics',
        'Email support',
        'Template library access',
        'Community support'
      ],
      highlighted: false
    },
    {
      name: 'Professional',
      price: '$99',
      period: '/month',
      description: 'For growing teams and businesses',
      features: [
        '20 AWS accounts',
        'Unlimited deployments',
        'Advanced analytics',
        'Priority support',
        'Custom templates',
        'Team collaboration',
        'Cost optimization',
        'API access'
      ],
      highlighted: true
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: '',
      description: 'For large organizations',
      features: [
        'Unlimited AWS accounts',
        'Unlimited deployments',
        'Enterprise analytics',
        '24/7 dedicated support',
        'Custom integrations',
        'SSO & SAML',
        'SLA guarantee',
        'On-premise option'
      ],
      highlighted: false
    }
  ];

  const stats = [
    { value: '10,000+', label: 'Deployments' },
    { value: '500+', label: 'Active Users' },
    { value: '99.9%', label: 'Uptime' },
    { value: '$2M+', label: 'Cost Saved' }
  ];

  return (
    <div className="landing-page">
      {/* Navigation */}
      <nav className="landing-nav">
        <div className="nav-container">
          <div className="nav-logo">
            <div className="logo-icon-radynamics">
              <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="20" cy="20" r="18" fill="url(#gradient1)"/>
                <path d="M15 12L25 20L15 28V12Z" fill="white"/>
                <defs>
                  <linearGradient id="gradient1" x1="0" y1="0" x2="40" y2="40">
                    <stop offset="0%" stopColor="#2F5DFF"/>
                    <stop offset="100%" stopColor="#00C48C"/>
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <span className="logo-text">RaDynamics</span>
          </div>
          <div className="nav-links">
            <a href="#features">Features</a>
            <a href="#services">Services</a>
            <a href="#pricing">Pricing</a>
            <a href="#testimonials">Testimonials</a>
          </div>
          <div className="nav-actions">
            <button className="btn-secondary" onClick={() => navigate('/login')}>
              Sign In
            </button>
            <button className="btn-primary" onClick={() => navigate('/signup')}>
              Get Started Free
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-container">
          <div className="hero-content">
            <div className="hero-badge">
              <span className="badge-icon">✨</span>
              <span>Enterprise Cloud Infrastructure Platform</span>
            </div>
            <h1 className="hero-title">
              Deploy AWS Infrastructure
              <span className="gradient-text"> in Minutes</span>
            </h1>
            <p className="hero-description">
              RaDynamics is the fastest way to deploy, manage, and optimize your AWS infrastructure. 
              No DevOps expertise required. Powered by Terraform automation.
            </p>
            <div className="hero-actions">
              <button className="btn-hero-primary" onClick={() => navigate('/signup')}>
                Start Free Trial
                <span className="btn-arrow">→</span>
              </button>
              <button className="btn-hero-secondary" onClick={() => navigate('/demo')}>
                <span className="play-icon">▶</span>
                Watch Demo
              </button>
            </div>
            <div className="hero-stats">
              {stats.map((stat, index) => (
                <div key={index} className="stat-item">
                  <div className="stat-value">{stat.value}</div>
                  <div className="stat-label">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="hero-image">
            <div className="dashboard-preview">
              <div className="preview-header">
                <div className="preview-dots">
                  <span></span><span></span><span></span>
                </div>
                <div className="preview-title">RaDynamics Dashboard</div>
              </div>
              <div className="preview-content">
                <div className="dashboard-mockup">
                  <div className="mockup-sidebar">
                    <div className="sidebar-item active"></div>
                    <div className="sidebar-item"></div>
                    <div className="sidebar-item"></div>
                    <div className="sidebar-item"></div>
                  </div>
                  <div className="mockup-main">
                    <div className="mockup-stats">
                      <div className="stat-card"></div>
                      <div className="stat-card"></div>
                      <div className="stat-card"></div>
                    </div>
                    <div className="mockup-chart">
                      <div className="chart-bars">
                        <div className="bar" style={{height: '60%'}}></div>
                        <div className="bar" style={{height: '80%'}}></div>
                        <div className="bar" style={{height: '45%'}}></div>
                        <div className="bar" style={{height: '90%'}}></div>
                        <div className="bar" style={{height: '70%'}}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features-section">
        <div className="section-container">
          <div className="section-header">
            <h2 className="section-title">Powerful Features</h2>
            <p className="section-subtitle">
              Everything you need to manage AWS infrastructure efficiently
            </p>
          </div>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
                <div className="feature-visual">
                  {index === 0 && (
                    <div className="visual-deployment">
                      <div className="deploy-arrow">→</div>
                      <div className="deploy-boxes">
                        <div className="deploy-box"></div>
                        <div className="deploy-box"></div>
                        <div className="deploy-box"></div>
                      </div>
                    </div>
                  )}
                  {index === 1 && (
                    <div className="visual-security">
                      <div className="security-shield">
                        <svg viewBox="0 0 24 24" fill="none">
                          <path d="M12 2L4 6V12C4 16.5 7.5 20.5 12 22C16.5 20.5 20 16.5 20 12V6L12 2Z" fill="url(#secGrad)"/>
                          <defs>
                            <linearGradient id="secGrad" x1="0" y1="0" x2="24" y2="24">
                              <stop offset="0%" stopColor="#2F5DFF"/>
                              <stop offset="100%" stopColor="#00C48C"/>
                            </linearGradient>
                          </defs>
                        </svg>
                      </div>
                    </div>
                  )}
                  {index === 2 && (
                    <div className="visual-cost">
                      <div className="cost-chart">
                        <div className="cost-line"></div>
                        <div className="cost-savings">-40%</div>
                      </div>
                    </div>
                  )}
                  {index === 3 && (
                    <div className="visual-analytics">
                      <div className="analytics-grid">
                        <div className="grid-item"></div>
                        <div className="grid-item"></div>
                        <div className="grid-item"></div>
                        <div className="grid-item"></div>
                      </div>
                    </div>
                  )}
                  {index === 4 && (
                    <div className="visual-code">
                      <div className="code-lines">
                        <div className="code-line"></div>
                        <div className="code-line short"></div>
                        <div className="code-line"></div>
                        <div className="code-line medium"></div>
                      </div>
                    </div>
                  )}
                  {index === 5 && (
                    <div className="visual-team">
                      <div className="team-avatars">
                        <div className="avatar"></div>
                        <div className="avatar"></div>
                        <div className="avatar"></div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="services-section">
        <div className="section-container">
          <div className="section-header">
            <h2 className="section-title">Supported AWS Services</h2>
            <p className="section-subtitle">
              Deploy and manage popular AWS services with one click
            </p>
          </div>
          <div className="services-carousel-wrapper">
            <div className="services-carousel">
              {/* Duplicate services for infinite scroll effect */}
              {[...services, ...services].map((service, index) => (
                <div key={index} className={`service-card ${service.comingSoon ? 'coming-soon' : ''}`}>
                  {service.comingSoon && <div className="coming-soon-badge">Coming Soon</div>}
                  <div className="service-icon">{service.icon}</div>
                  <h3 className="service-name">{service.name}</h3>
                  <p className="service-description">{service.description}</p>
                  <ul className="service-capabilities">
                    {service.capabilities.map((cap, idx) => (
                      <li key={idx}>
                        <span className="check-icon">✓</span>
                        {cap}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works-section">
        <div className="section-container">
          <div className="section-header">
            <h2 className="section-title">How It Works</h2>
            <p className="section-subtitle">
              Get started in three simple steps
            </p>
          </div>
          <div className="steps-container">
            <div className="step-item">
              <div className="step-number">1</div>
              <div className="step-content">
                <h3>Connect Your AWS Account</h3>
                <p>Securely link your AWS credentials with bank-grade encryption</p>
                <div className="step-visual">
                  <div className="connection-visual">
                    <div className="conn-box left">
                      <svg viewBox="0 0 40 40" fill="none">
                        <rect width="40" height="40" rx="8" fill="#FF9900"/>
                        <text x="20" y="25" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">AWS</text>
                      </svg>
                    </div>
                    <div className="conn-line"></div>
                    <div className="conn-box right">
                      <svg viewBox="0 0 40 40" fill="none">
                        <circle cx="20" cy="20" r="18" fill="url(#connGrad)"/>
                        <defs>
                          <linearGradient id="connGrad" x1="0" y1="0" x2="40" y2="40">
                            <stop offset="0%" stopColor="#2F5DFF"/>
                            <stop offset="100%" stopColor="#00C48C"/>
                          </linearGradient>
                        </defs>
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="step-arrow">→</div>
            <div className="step-item">
              <div className="step-number">2</div>
              <div className="step-content">
                <h3>Choose Your Resources</h3>
                <p>Select from templates or customize your infrastructure</p>
                <div className="step-visual">
                  <div className="resource-visual">
                    <div className="resource-grid">
                      <div className="resource-item">EC2</div>
                      <div className="resource-item selected">S3</div>
                      <div className="resource-item">RDS</div>
                      <div className="resource-item">IAM</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="step-arrow">→</div>
            <div className="step-item">
              <div className="step-number">3</div>
              <div className="step-content">
                <h3>Deploy & Monitor</h3>
                <p>One-click deployment with real-time monitoring</p>
                <div className="step-visual">
                  <div className="monitor-visual">
                    <div className="monitor-graph">
                      <div className="graph-line"></div>
                      <div className="graph-dots">
                        <div className="dot"></div>
                        <div className="dot"></div>
                        <div className="dot"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="use-cases-section">
        <div className="section-container">
          <div className="section-header">
            <h2 className="section-title">Built For Everyone</h2>
            <p className="section-subtitle">
              From startups to enterprises, we've got you covered
            </p>
          </div>
          <div className="use-cases-grid">
            {useCases.map((useCase, index) => (
              <div key={index} className="use-case-card">
                <div className="use-case-icon">{useCase.icon}</div>
                <h3 className="use-case-title">{useCase.title}</h3>
                <p className="use-case-description">{useCase.description}</p>
                <ul className="use-case-benefits">
                  {useCase.benefits.map((benefit, idx) => (
                    <li key={idx}>
                      <span className="benefit-icon">✓</span>
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="testimonials-section">
        <div className="section-container">
          <div className="section-header">
            <h2 className="section-title">Loved by Teams Worldwide</h2>
            <p className="section-subtitle">
              See what our customers have to say
            </p>
          </div>
          <div className="testimonials-grid">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="testimonial-card">
                <div className="testimonial-rating">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <span key={i} className="star">⭐</span>
                  ))}
                </div>
                <p className="testimonial-content">"{testimonial.content}"</p>
                <div className="testimonial-author">
                  <div className="author-avatar">{testimonial.avatar}</div>
                  <div className="author-info">
                    <div className="author-name">{testimonial.name}</div>
                    <div className="author-role">{testimonial.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="pricing-section">
        <div className="section-container">
          <div className="section-header">
            <h2 className="section-title">Simple, Transparent Pricing</h2>
            <p className="section-subtitle">
              Choose the plan that fits your needs
            </p>
          </div>
          <div className="pricing-grid">
            {pricingPlans.map((plan, index) => (
              <div key={index} className={`pricing-card ${plan.highlighted ? 'highlighted' : ''}`}>
                {plan.highlighted && <div className="popular-badge">Most Popular</div>}
                <h3 className="plan-name">{plan.name}</h3>
                <div className="plan-price">
                  <span className="price">{plan.price}</span>
                  <span className="period">{plan.period}</span>
                </div>
                <p className="plan-description">{plan.description}</p>
                <ul className="plan-features">
                  {plan.features.map((feature, idx) => (
                    <li key={idx}>
                      <span className="feature-check">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <button 
                  className={`plan-button ${plan.highlighted ? 'primary' : 'secondary'}`}
                  onClick={() => navigate('/signup')}
                >
                  {plan.name === 'Enterprise' ? 'Contact Sales' : 'Start Free Trial'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-container">
          <h2 className="cta-title">Ready to Transform Your Infrastructure?</h2>
          <p className="cta-description">
            Join thousands of teams already using RaDynamics to deploy faster and save costs
          </p>
          <div className="cta-actions">
            <button className="btn-cta-primary" onClick={() => navigate('/signup')}>
              Start Free Trial
              <span className="btn-arrow">→</span>
            </button>
            <button className="btn-cta-secondary" onClick={() => navigate('/contact')}>
              Talk to Sales
            </button>
          </div>
          <p className="cta-note">No credit card required • 14-day free trial • Cancel anytime</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-container">
          <div className="footer-grid">
            <div className="footer-column">
              <div className="footer-logo">
                <div className="logo-icon-radynamics">
                  <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="20" cy="20" r="18" fill="url(#footerGrad)"/>
                    <path d="M15 12L25 20L15 28V12Z" fill="white"/>
                    <defs>
                      <linearGradient id="footerGrad" x1="0" y1="0" x2="40" y2="40">
                        <stop offset="0%" stopColor="#2F5DFF"/>
                        <stop offset="100%" stopColor="#00C48C"/>
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
                <span className="logo-text">RaDynamics</span>
              </div>
              <p className="footer-description">
                Enterprise cloud infrastructure automation platform powered by Terraform
              </p>
              <div className="social-links">
                <a href="#" className="social-link">🐦</a>
                <a href="#" className="social-link">💼</a>
                <a href="#" className="social-link">📘</a>
                <a href="#" className="social-link">📷</a>
              </div>
            </div>
            <div className="footer-column">
              <h4>Product</h4>
              <a href="#features">Features</a>
              <a href="#services">Services</a>
              <a href="#pricing">Pricing</a>
              <a href="/docs">Documentation</a>
            </div>
            <div className="footer-column">
              <h4>Company</h4>
              <a href="/about">About Us</a>
              <a href="/blog">Blog</a>
              <a href="/careers">Careers</a>
              <a href="/contact">Contact</a>
            </div>
            <div className="footer-column">
              <h4>Resources</h4>
              <a href="/docs">Documentation</a>
              <a href="/api">API Reference</a>
              <a href="/support">Support</a>
              <a href="/status">Status</a>
            </div>
            <div className="footer-column">
              <h4>Legal</h4>
              <a href="/privacy">Privacy Policy</a>
              <a href="/terms">Terms of Service</a>
              <a href="/security">Security</a>
              <a href="/compliance">Compliance</a>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2024 RaDynamics. All rights reserved.</p>
            <p>Made with ❤️ for developers</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
