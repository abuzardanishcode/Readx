import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Link from 'next/link';

export default function AboutPage() {
  const team = [
    {
      name: 'Mohammad Abuzar',
      role: 'Founder & Developer',
      image: 'https://ui-avatars.com/api/?name=Mohammad+Abuzar&background=0D8ABC&color=fff&size=200',
      bio: 'Full-stack developer passionate about building community-driven platforms'
    }
  ];

  const values = [
    {
      icon: '🌱',
      title: 'Sustainability',
      description: 'Promoting circular economy through book reuse and sharing'
    },
    {
      icon: '🤝',
      title: 'Community',
      description: 'Building connections between book lovers'
    },
    {
      icon: '📚',
      title: 'Accessibility',
      description: 'Making books accessible to everyone, regardless of budget'
    },
    {
      icon: '💡',
      title: 'Knowledge Sharing',
      description: 'Fostering a culture of learning and collaboration'
    }
  ];

  const milestones = [
    { year: '2025', event: 'ReadX Platform Launched', description: 'Started with a vision to connect book lovers' },
    { year: '2025', event: '1000+ Books Listed', description: 'Community grows with diverse collections' },
    { year: '2025', event: '500+ Exchanges Made', description: 'Successfully facilitating book exchanges' },
    { year: 'Future', event: 'Expanding Nationwide', description: 'Plans to reach every city in India' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <Badge variant="default" className="mb-4 bg-white/20 text-white backdrop-blur-sm">
            About ReadX
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold mb-6">
            Building a Community of<br />Book Lovers
          </h1>
          <p className="text-xl md:text-2xl text-blue-100 max-w-3xl mx-auto">
            ReadX is a community-driven platform that makes book exchange, discovery, and sharing accessible to everyone
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <Card className="p-8 md:p-12">
              <div className="text-center mb-8">
                <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
                  Our Mission
                </h2>
              </div>
              <p className="text-lg text-gray-700 leading-relaxed mb-6">
                Books are timeless sources of knowledge, yet access remains limited due to high costs and availability issues. 
                Many readers, particularly students, cannot afford to buy new books frequently. While digital platforms have 
                improved access to e-books, there is still a lack of community-based systems that allow readers to exchange 
                physical books permanently or purchase them through mutual understanding[file:1].
              </p>
              <p className="text-lg text-gray-700 leading-relaxed">
                ReadX bridges this gap by providing a Next.js-powered web platform where users can exchange books without 
                returning them, purchase books directly or through item/money exchange, post requests for books they need, 
                and participate in discussion forums to get or share recommendations[file:1].
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
              Our Core Values
            </h2>
            <p className="text-xl text-gray-600">What drives us every day</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {values.map((value, index) => (
              <Card key={index} className="p-6 text-center hover:scale-105 transition-transform">
                <div className="text-5xl mb-4">{value.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{value.title}</h3>
                <p className="text-gray-600">{value.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
              How ReadX Works
            </h2>
          </div>

          <div className="max-w-4xl mx-auto space-y-8">
            {[
              {
                step: '01',
                title: 'User Authentication',
                description: 'Sign up using email or Google OAuth for secure access to the platform[file:1]',
                icon: '🔐'
              },
              {
                step: '02',
                title: 'Book Listing',
                description: 'List books you want to exchange, sell, or donate with detailed descriptions and images[file:1]',
                icon: '📝'
              },
              {
                step: '03',
                title: 'Exchange or Purchase',
                description: 'Choose between Exchange or Buy. All exchanges are final and non-returnable based on mutual understanding[file:1]',
                icon: '🔄'
              },
              {
                step: '04',
                title: 'Forum Interaction',
                description: 'Post what you\'re looking for in the forum. Others can reply with offers or suggestions[file:1]',
                icon: '💬'
              },
              {
                step: '05',
                title: 'Transaction & Communication',
                description: 'Chat with interested users, negotiate, and finalize the deal safely[file:1]',
                icon: '✅'
              }
            ].map((item, index) => (
              <Card key={index} className="p-6 flex gap-6 hover:shadow-xl transition-shadow">
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-2xl">
                    {item.step}
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-3xl">{item.icon}</span>
                    <h3 className="text-2xl font-bold text-gray-900">{item.title}</h3>
                  </div>
                  <p className="text-gray-700 text-lg">{item.description}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
              Our Journey
            </h2>
          </div>

          <div className="max-w-4xl mx-auto">
            {milestones.map((milestone, index) => (
              <div key={index} className="flex gap-6 mb-8 relative">
                {index < milestones.length - 1 && (
                  <div className="absolute left-6 top-12 bottom-0 w-0.5 bg-gradient-to-b from-blue-600 to-purple-600"></div>
                )}
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold relative z-10">
                    {index + 1}
                  </div>
                </div>
                <Card className="flex-1 p-6">
                  <Badge variant="primary" size="sm" className="mb-2">{milestone.year}</Badge>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{milestone.event}</h3>
                  <p className="text-gray-600">{milestone.description}</p>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
              Meet the Team
            </h2>
            <p className="text-xl text-gray-600">Built with passion by book lovers, for book lovers</p>
          </div>

          <div className="max-w-2xl mx-auto">
            {team.map((member, index) => (
              <Card key={index} className="p-8 text-center">
                <img 
                  src={member.image}
                  alt={member.name}
                  className="w-32 h-32 rounded-full mx-auto mb-4 border-4 border-blue-600"
                />
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{member.name}</h3>
                <Badge variant="primary" className="mb-4">{member.role}</Badge>
                <p className="text-gray-600 text-lg">{member.bio}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Join Our Growing Community
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Be part of a movement that promotes literacy, sustainability, and community building
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/books">
              <Button variant="secondary" size="lg">
                Browse Books
              </Button>
            </Link>
            <Link href="/list-book">
              <Button variant="outline" size="lg" className="bg-transparent border-white text-white hover:bg-white hover:text-blue-600">
                List Your Book
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
    