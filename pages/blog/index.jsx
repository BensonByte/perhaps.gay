/**
 * Public Blog Page - Modern Design
 */
import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Calendar, ArrowRight, Clock, Search, Sparkles } from 'lucide-react';
import { db } from '@/lib/db';
import VersionBadge from '@/components/shared/VersionBadge';

const CATEGORIES = [
  { value: 'all', label: 'All Posts', emoji: '📚' },
  { value: 'general', label: 'General', emoji: '✨' },
  { value: 'tutorial', label: 'Tutorials', emoji: '📖' },
  { value: 'announcement', label: 'Announcements', emoji: '📢' },
  { value: 'company', label: 'Company', emoji: '🏢' },
  { value: 'product', label: 'Product', emoji: '🚀' },
];

export async function getStaticProps() {
  try {
    const posts = await db.blogPost.findMany({
      where: { published: true },
      orderBy: [{ featured: 'desc' }, { publishedAt: 'desc' }],
      include: {
        author: {
          select: {
            name: true,
            handle: true,
            image: true,
          },
        },
      },
    });

    return {
      props: {
        posts: JSON.parse(JSON.stringify(posts)),
      },
      revalidate: 60,
    };
  } catch (error) {
    console.error('Error fetching blog posts:', error);
    return {
      props: {
        posts: [],
      },
      revalidate: 60,
    };
  }
}

function FeaturedCard({ post }) {
  const readingTime = Math.ceil(post.content.split(/\s+/).length / 200);

  return (
    <Link href={`/blog/${post.slug}`}>
      <motion.article
        whileHover={{ y: -8 }}
        className="group relative bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl overflow-hidden shadow-2xl"
      >
        <div className="md:flex">
          {post.coverImage && (
            <div className="relative md:w-1/2 h-64 md:h-auto md:min-h-[400px]">
              <Image
                src={post.coverImage}
                alt={post.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-gray-900/80 via-gray-900/40 to-transparent md:hidden" />
            </div>
          )}
          <div className={`relative p-8 md:p-12 flex flex-col justify-center ${post.coverImage ? 'md:w-1/2' : 'w-full'}`}>
            <div className="flex items-center gap-3 mb-4">
              <span className="flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-semibold rounded-full">
                <Sparkles className="w-3 h-3" />
                Featured
              </span>
              <span className="px-3 py-1 bg-white/10 text-white/80 text-xs font-medium rounded-full capitalize">
                {post.category}
              </span>
            </div>
            <h2 className="text-2xl md:text-4xl font-bold text-white mb-4 leading-tight group-hover:text-blue-300 transition-colors">
              {post.title}
            </h2>
            <p className="text-gray-300 mb-6 line-clamp-3 text-lg">
              {post.excerpt}
            </p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {post.author?.image && (
                  <Image
                    src={post.author.image}
                    alt={post.author.name || 'Author'}
                    width={40}
                    height={40}
                    className="rounded-full ring-2 ring-white/20"
                  />
                )}
                <div>
                  <p className="text-white font-medium">{post.author?.name || 'Anonymous'}</p>
                  <p className="text-gray-400 text-sm flex items-center gap-2">
                    <span>{new Date(post.publishedAt || post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                    <span>·</span>
                    <span>{readingTime} min read</span>
                  </p>
                </div>
              </div>
              <span className="hidden md:flex items-center gap-2 text-white font-medium group-hover:gap-3 transition-all">
                Read article <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </div>
        </div>
      </motion.article>
    </Link>
  );
}

function PostCard({ post, index }) {
  const readingTime = Math.ceil(post.content.split(/\s+/).length / 200);

  return (
    <Link href={`/blog/${post.slug}`}>
      <motion.article
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
        whileHover={{ y: -8 }}
        className="group h-full bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl hover:border-gray-200 transition-all duration-300"
      >
        {post.coverImage ? (
          <div className="relative h-52 overflow-hidden">
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
            <div className="absolute top-3 left-3 flex items-center gap-2">
              <span className="px-2.5 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full capitalize text-gray-700">
                {post.category}
              </span>
            </div>
          </div>
        ) : (
          <div className="h-52 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center relative">
            <span className="text-white/30 text-8xl font-black">
              {post.title.charAt(0)}
            </span>
            <div className="absolute top-3 left-3">
              <span className="px-2.5 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-semibold rounded-full capitalize">
                {post.category}
              </span>
            </div>
          </div>
        )}
        <div className="p-6">
          <h3 className="font-bold text-gray-900 text-xl mb-3 line-clamp-2 group-hover:text-blue-600 transition-colors">
            {post.title}
          </h3>
          <p className="text-gray-500 mb-4 line-clamp-2 text-sm leading-relaxed">
            {post.excerpt}
          </p>
          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            <div className="flex items-center gap-2">
              {post.author?.image ? (
                <Image
                  src={post.author.image}
                  alt={post.author.name || ''}
                  width={28}
                  height={28}
                  className="rounded-full"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                  {post.author?.name?.charAt(0) || 'A'}
                </div>
              )}
              <span className="text-sm text-gray-600 font-medium">
                {post.author?.name || 'Anonymous'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <Clock className="w-3.5 h-3.5" />
              {readingTime} min
            </div>
          </div>
        </div>
      </motion.article>
    </Link>
  );
}

export default function BlogPage({ posts }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPosts = posts.filter((post) => {
    const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory;
    const matchesSearch = !searchQuery || 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const featuredPost = filteredPosts.find((p) => p.featured);
  const regularPosts = filteredPosts.filter((p) => !p.featured || p !== featuredPost);

  return (
    <>
      <Head>
        <title>Blog - Vibez</title>
        <meta name="description" content="Latest news, updates, and tutorials from the Vibez team." />
      </Head>

      <div className="min-h-screen bg-[#fafafa]">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-xl border-b border-gray-100 sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <Link href="/" className="text-xl font-bold text-gray-900">
                Vibez
              </Link>
              <nav className="hidden md:flex items-center gap-8">
                <Link href="/blog" className="text-sm font-medium text-gray-900">
                  Blog
                </Link>
                <Link href="/changelogs" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
                  Changelog
                </Link>
                <Link href="/support" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
                  Support
                </Link>
              </nav>
              <Link
                href="/login"
                className="px-5 py-2 bg-gray-900 text-white text-sm font-medium rounded-full hover:bg-gray-800 transition-colors"
              >
                Sign in
              </Link>
            </div>
          </div>
        </header>

        {/* Hero */}
        <section className="py-16 md:py-24 bg-white border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center max-w-3xl mx-auto mb-12"
            >
              <span className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 text-sm font-medium rounded-full mb-6">
                <Sparkles className="w-4 h-4" />
                Our Blog
              </span>
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 tracking-tight">
                Insights & Updates
              </h1>
              <p className="text-xl text-gray-500 leading-relaxed">
                Discover the latest news, tutorials, and insights from our team. 
                Stay updated with product launches, tips, and behind-the-scenes stories.
              </p>
            </motion.div>

            {/* Search */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="max-w-xl mx-auto"
            >
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search articles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
            </motion.div>
          </div>
        </section>

        {/* Category Filter */}
        <section className="py-6 bg-white border-b border-gray-100 sticky top-16 z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => setSelectedCategory(cat.value)}
                  className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-full whitespace-nowrap transition-all ${
                    selectedCategory === cat.value
                      ? 'bg-gray-900 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <span>{cat.emoji}</span>
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Posts */}
        <section className="py-12 md:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {filteredPosts.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20"
              >
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Search className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No posts found</h3>
                <p className="text-gray-500">
                  Try adjusting your search or filter to find what you're looking for.
                </p>
              </motion.div>
            ) : (
              <>
                {/* Featured Post */}
                {featuredPost && !searchQuery && selectedCategory === 'all' && (
                  <div className="mb-12">
                    <FeaturedCard post={featuredPost} />
                  </div>
                )}

                {/* Posts Grid */}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {regularPosts.map((post, index) => (
                    <PostCard key={post.id} post={post} index={index} />
                  ))}
                </div>

                {/* Load More Placeholder */}
                {regularPosts.length >= 9 && (
                  <div className="text-center mt-12">
                    <button className="px-8 py-3 bg-gray-900 text-white font-medium rounded-full hover:bg-gray-800 transition-colors">
                      Load more articles
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* Newsletter */}
        <section className="py-16 md:py-24 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Never miss an update
              </h2>
              <p className="text-white/80 mb-8 text-lg max-w-xl mx-auto">
                Subscribe to our newsletter and get the latest articles delivered to your inbox.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto">
                <input
                  type="email"
                  placeholder="you@example.com"
                  className="w-full px-5 py-3.5 bg-white/10 border border-white/20 rounded-full text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent backdrop-blur-sm"
                />
                <button className="w-full sm:w-auto px-8 py-3.5 bg-white text-gray-900 font-semibold rounded-full hover:bg-gray-100 transition-colors whitespace-nowrap shadow-lg">
                  Subscribe
                </button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-12 bg-white border-t border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <Link href="/" className="text-xl font-bold text-gray-900">
                Vibez
              </Link>
              <div className="flex items-center gap-8 text-sm text-gray-500">
                <Link href="/blog" className="hover:text-gray-900 transition-colors">
                  Blog
                </Link>
                <Link href="/changelogs" className="hover:text-gray-900 transition-colors">
                  Changelog
                </Link>
                <Link href="/support" className="hover:text-gray-900 transition-colors">
                  Support
                </Link>
                <Link href="/terms" className="hover:text-gray-900 transition-colors">
                  Terms
                </Link>
                <Link href="/privacy" className="hover:text-gray-900 transition-colors">
                  Privacy
                </Link>
              </div>
              <div className="flex items-center gap-3">
                <p className="text-sm text-gray-400">
                  © {new Date().getFullYear()} Vibez. All rights reserved.
                </p>
                <VersionBadge />
              </div>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
