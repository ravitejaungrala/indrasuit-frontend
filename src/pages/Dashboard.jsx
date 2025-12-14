import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function Dashboard() {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
    }
  }, [navigate]);

  const modules = [
    {
      title: 'Compute Resources',
      description: 'Deploy and manage virtual machines with custom configurations',
      icon: '⚡',
      href: '/deploy/ec2',
    },
    {
      title: 'Storage Solutions',
      description: 'Create and configure scalable cloud storage',
      icon: '💾',
      href: '/deploy/s3',
    },
    {
      title: 'Access Management',
      description: 'Manage user identities and access permissions',
      icon: '🔐',
      href: '/deploy/iam',
    },
  ];

  const features = [
    {
      icon: '🚀',
      title: 'Instant Infrastructure Deployment',
      description: 'Deploy cloud resources in seconds with automated workflows'
    },
    {
      icon: '🔒',
      title: 'Production Security Standards',
      description: 'Enterprise-grade security and compliance built-in'
    },
    {
      icon: '📊',
      title: 'Real-time Monitoring & Analytics',
      description: 'Complete visibility into your infrastructure status'
    }
  ];

  return (
    <div style={{ background: '#FFFFFF', minHeight: '100vh' }}>
      <Navbar />

      {/* Hero Section */}
      <div style={{ 
        background: 'linear-gradient(180deg, #F5F6FA 0%, #FFFFFF 100%)',
        borderBottom: '1px solid #E5E7EB',
        padding: '5rem 2rem'
      }}>
        <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'center' }}>
          <div style={{ 
            display: 'inline-block',
            background: '#EEF2FF',
            color: '#2F5DFF',
            padding: '0.5rem 1rem',
            borderRadius: '20px',
            fontSize: '0.875rem',
            fontWeight: '600',
            marginBottom: '1.5rem'
          }}>
            ✨ Enterprise Cloud Platform
          </div>

          <h1 style={{ 
            fontSize: '3rem', 
            fontWeight: '800', 
            marginBottom: '1.5rem', 
            color: '#1B263B',
            letterSpacing: '-0.03em',
            lineHeight: '1.2'
          }}>
            Enterprise Cloud Infrastructure<br/>Automation Platform
          </h1>
          
          <p style={{ 
            fontSize: '1.25rem', 
            color: '#6B7280', 
            maxWidth: '700px', 
            margin: '0 auto 2.5rem', 
            lineHeight: '1.7',
            fontWeight: '400'
          }}>
            Build, deploy and manage AWS infrastructure instantly using a visual interface powered by Terraform automation.
          </p>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button 
              className="btn btn-primary" 
              style={{ padding: '1rem 2rem', fontSize: '1rem' }}
              onClick={() => navigate('/deploy')}
            >
              Deploy Resources →
            </button>
            <button 
              className="btn btn-outline" 
              style={{ padding: '1rem 2rem', fontSize: '1rem' }}
              onClick={() => navigate('/deployments')}
            >
              View Deployments
            </button>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div style={{ padding: '4rem 2rem', background: '#FFFFFF' }}>
        <div className="container" style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ 
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '2rem',
            marginBottom: '4rem'
          }}>
            {features.map((feature, index) => (
              <div key={index} style={{
                background: '#FFFFFF',
                padding: '2rem',
                borderRadius: '8px',
                border: '1px solid #E5E7EB',
                transition: 'all 0.2s'
              }}>
                <div style={{ 
                  fontSize: '2.5rem', 
                  marginBottom: '1rem',
                  background: '#F5F6FA',
                  width: '60px',
                  height: '60px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {feature.icon}
                </div>
                <h3 style={{ 
                  fontWeight: '700', 
                  fontSize: '1.125rem',
                  marginBottom: '0.75rem',
                  color: '#1B263B'
                }}>
                  {feature.title}
                </h3>
                <p style={{ 
                  fontSize: '0.95rem', 
                  color: '#6B7280',
                  lineHeight: '1.6'
                }}>
                  {feature.description}
                </p>
              </div>
            ))}
          </div>

          {/* Modules Section */}
          <div>
            <h2 style={{ 
              fontSize: '2rem', 
              fontWeight: '700', 
              marginBottom: '0.5rem',
              color: '#1B263B',
              textAlign: 'center'
            }}>
              Available Resources
            </h2>
            <p style={{ 
              fontSize: '1.125rem', 
              color: '#6B7280',
              textAlign: 'center',
              marginBottom: '3rem'
            }}>
              Choose from our comprehensive suite of cloud resources
            </p>

            <div style={{ 
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '1.5rem',
              marginBottom: '2rem'
            }}>
              {modules.map((module) => (
                <Link key={module.title} to={module.href} className="module-card">
                  <div style={{
                    background: '#F5F6FA',
                    width: '56px',
                    height: '56px',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.75rem',
                    marginBottom: '1.25rem'
                  }}>
                    {module.icon}
                  </div>
                  <h3 style={{ 
                    fontSize: '1.125rem',
                    fontWeight: '700',
                    marginBottom: '0.75rem',
                    color: '#1B263B'
                  }}>
                    {module.title}
                  </h3>
                  <p style={{ 
                    fontSize: '0.95rem',
                    color: '#6B7280',
                    lineHeight: '1.6'
                  }}>
                    {module.description}
                  </p>
                </Link>
              ))}
            </div>

            <div style={{ textAlign: 'center' }}>
              <button 
                className="btn btn-primary" 
                style={{ padding: '0.875rem 2rem', fontSize: '1rem' }}
                onClick={() => navigate('/deploy')}
              >
                View All Resources →
              </button>
            </div>
          </div>

          {/* Quick Start Guide */}
          <div style={{ 
            marginTop: '4rem', 
            background: '#F5F6FA',
            borderRadius: '12px',
            padding: '3rem',
            border: '1px solid #E5E7EB'
          }}>
            <h2 style={{ 
              fontSize: '1.75rem', 
              fontWeight: '700', 
              color: '#1B263B', 
              marginBottom: '2rem',
              textAlign: 'center'
            }}>
              Quick Start Guide
            </h2>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '2rem'
            }}>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'start' }}>
                <div style={{ 
                  background: '#2F5DFF',
                  color: 'white',
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                  flexShrink: 0,
                  fontSize: '1.125rem'
                }}>1</div>
                <div>
                  <div style={{ fontWeight: '600', color: '#1B263B', marginBottom: '0.5rem', fontSize: '1.05rem' }}>
                    Connect Cloud Account
                  </div>
                  <div style={{ fontSize: '0.95rem', color: '#6B7280', lineHeight: '1.6' }}>
                    Add your cloud provider credentials securely
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'start' }}>
                <div style={{ 
                  background: '#00C48C',
                  color: 'white',
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                  flexShrink: 0,
                  fontSize: '1.125rem'
                }}>2</div>
                <div>
                  <div style={{ fontWeight: '600', color: '#1B263B', marginBottom: '0.5rem', fontSize: '1.05rem' }}>
                    Select Resource Type
                  </div>
                  <div style={{ fontSize: '0.95rem', color: '#6B7280', lineHeight: '1.6' }}>
                    Choose from available infrastructure modules
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'start' }}>
                <div style={{ 
                  background: '#FF8A00',
                  color: 'white',
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                  flexShrink: 0,
                  fontSize: '1.125rem'
                }}>3</div>
                <div>
                  <div style={{ fontWeight: '600', color: '#1B263B', marginBottom: '0.5rem', fontSize: '1.05rem' }}>
                    Deploy & Monitor
                  </div>
                  <div style={{ fontSize: '0.95rem', color: '#6B7280', lineHeight: '1.6' }}>
                    Track deployment status in real-time
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
