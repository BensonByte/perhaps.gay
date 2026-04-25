/**
 * Individual Blog Post Page - Modern Design
 */
import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { motion, useScroll, useSpring } from 'framer-motion';
import {
  Calendar,
  ArrowLeft,
  Clock,
  Tag,
  Share2,
  Twitter,
  Linkedin,
  Link2,
  Check,
  ChevronUp,
  Eye,
  Heart,
  MessageCircle,
  Bookmark,
  ArrowRight,
} from 'lucide-react';
import { db } from '@/lib/db';
import VersionBadge from '@/components/shared/VersionBadge';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export async function getStaticPaths() {
  try {
    const posts = await db.blogPost.findMany({
      where: { published: true },
      select: { slug: true },
    });

    return {
      paths: posts.map((post) => ({ params: { slug: post.slug } })),
      fallback: 'blocking',
    };
  } catch (error) {
    return {
      paths: [],
      fallback: 'blocking',
    };
  }
}

export async function getStaticProps({ params }) {
  try {
    const post = await db.blogPost.findUnique({
      where: { slug: params.slug },
      include: {
        author: {
          select: {
            name: true,
            handle: true,
            image: true,
            bio: true,
          },
        },
      },
    });

    if (!post || !post.published) {
      return { notFound: true };
    }

    // Increment views
    await db.blogPost.update({
      where: { id: post.id },
      data: { views: { increment: 1 } },
    });

    // Get related posts
    const relatedPosts = await db.blogPost.findMany({
      where: {
        published: true,
        id: { not: post.id },
        category: post.category,
      },
      take: 3,
      orderBy: { publishedAt: 'desc' },
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        coverImage: true,
        publishedAt: true,
        category: true,
        author: {
          select: {
            name: true,
            image: true,
          },
        },
      },
    });

    return {
      props: {
        post: JSON.parse(JSON.stringify(post)),
        relatedPosts: JSON.parse(JSON.stringify(relatedPosts)),
      },
      revalidate: 60,
    };
  } catch (error) {
    console.error('Error fetching blog post:', error);
    return { notFound: true };
  }
}

export default function BlogPostPage({ post, relatedPosts }) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const readingTime = Math.ceil(post.content.split(/\s+/).length / 200);
  const tags = post.tags ? JSON.parse(post.tags) : [];

  // Reading progress
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 500);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareTwitter = () => {
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(window.location.href)}`,
      '_blank'
    );
  };

  const shareLinkedIn = () => {
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`,
      '_blank'
    );
  };

  if (router.isFallback) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fafafa]">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-gray-200 border-t-gray-900" />
          <p className="text-gray-500 text-sm">Loading article...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>{post.title} - Vibez Blog</title>
        <meta name="description" content={post.excerpt} />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.excerpt} />
        {post.coverImage && <meta property="og:image" content={post.coverImage} />}
        <meta property="og:type" content="article" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={post.title} />
        <meta name="twitter:description" content={post.excerpt} />
      </Head>

      {/* Reading Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 origin-left z-50"
        style={{ scaleX }}
      />

      <div className="min-h-screen bg-[#fafafa]">
        {/* Floating Header */}
        <motion.header
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-b border-gray-100 z-40"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <Link
                href="/blog"
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors group"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                <span className="text-sm font-medium">Blog</span>
              </Link>

              <div className="hidden md:flex items-center gap-1 max-w-md">
                <span className="text-sm text-gray-500 truncate">{post.title}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={shareTwitter}
                  className="p-2 text-gray-400 hover:text-[#1DA1F2] hover:bg-blue-50 rounded-full transition-all"
                  title="Share on Twitter"
                >
                  <Twitter className="w-4 h-4" />
                </button>
                <button
                  onClick={shareLinkedIn}
                  className="p-2 text-gray-400 hover:text-[#0A66C2] hover:bg-blue-50 rounded-full transition-all"
                  title="Share on LinkedIn"
                >
                  <Linkedin className="w-4 h-4" />
                </button>
                <button
                  onClick={copyLink}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all"
                  title="Copy link"
                >
                  {copied ? <Check className="w-4 h-4 text-green-500" /> : <Link2 className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </motion.header>

        {/* Hero Section */}
        <section className="pt-24 pb-12 md:pt-32 md:pb-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              {/* Category & Meta */}
              <div className="flex flex-wrap items-center gap-3 mb-6">
                <span className="px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xs font-semibold rounded-full uppercase tracking-wider">
                  {post.category}
                </span>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    {readingTime} min read
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Eye className="w-4 h-4" />
                    {post.views?.toLocaleString() || 0} views
                  </span>
                </div>
              </div>

              {/* Title */}
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-[1.1] tracking-tight">
                {post.title}
              </h1>

              {/* Excerpt */}
              <p className="text-xl md:text-2xl text-gray-500 leading-relaxed mb-8 font-light">
                {post.excerpt}
              </p>

              {/* Author & Date */}
              <div className="flex items-center justify-between flex-wrap gap-4 pb-8 border-b border-gray-200">
                <div className="flex items-center gap-4">
                  {post.author?.image ? (
                    <Image
                      src={post.author.image}
                      alt={post.author.name || 'Author'}
                      width={56}
                      height={56}
                      className="rounded-full ring-2 ring-white shadow-md"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-lg">
                      {post.author?.name?.charAt(0) || 'A'}
                    </div>
                  )}
                  <div>
                    <p className="font-semibold text-gray-900 text-lg">
                      {post.author?.name || 'Anonymous'}
                    </p>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      {post.author?.handle && (
                        <Link
                          href={`/${post.author.handle}`}
                          className="text-blue-600 hover:underline"
                        >
                          @{post.author.handle}
                        </Link>
                      )}
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(post.publishedAt || post.createdAt).toLocaleDateString('en-US', {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Share buttons - mobile */}
                <div className="flex items-center gap-2 md:hidden">
                  <button
                    onClick={shareTwitter}
                    className="p-2.5 bg-gray-100 text-gray-600 hover:bg-blue-100 hover:text-[#1DA1F2] rounded-full transition-all"
                  >
                    <Twitter className="w-4 h-4" />
                  </button>
                  <button
                    onClick={copyLink}
                    className="p-2.5 bg-gray-100 text-gray-600 hover:bg-gray-200 rounded-full transition-all"
                  >
                    {copied ? <Check className="w-4 h-4 text-green-500" /> : <Share2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Cover Image - Full Width */}
        {post.coverImage && (
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="pb-12 md:pb-16"
          >
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="relative aspect-[2/1] md:aspect-[21/9] rounded-2xl md:rounded-3xl overflow-hidden shadow-2xl">
                <Image
                  src={post.coverImage}
                  alt={post.title}
                  fill
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>
            </div>
          </motion.section>
        )}

        {/* Article Content */}
        <article className="pb-16">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="prose prose-lg md:prose-xl max-w-none
                prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-gray-900
                prose-h2:text-3xl prose-h2:mt-12 prose-h2:mb-6
                prose-h3:text-2xl prose-h3:mt-8 prose-h3:mb-4
                prose-p:text-gray-600 prose-p:leading-relaxed
                prose-a:text-blue-600 prose-a:no-underline hover:prose-a:underline prose-a:font-medium
                prose-strong:text-gray-900 prose-strong:font-semibold
                prose-code:text-pink-600 prose-code:bg-pink-50 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:font-normal prose-code:before:content-none prose-code:after:content-none
                prose-pre:bg-gray-900 prose-pre:text-gray-100 prose-pre:rounded-xl prose-pre:shadow-lg
                prose-blockquote:border-l-4 prose-blockquote:border-blue-500 prose-blockquote:bg-blue-50 prose-blockquote:rounded-r-xl prose-blockquote:py-4 prose-blockquote:px-6 prose-blockquote:not-italic prose-blockquote:text-gray-700
                prose-img:rounded-xl prose-img:shadow-lg
                prose-ul:text-gray-600 prose-ol:text-gray-600
                prose-li:marker:text-gray-400"
            >
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
            </motion.div>

            {/* Tags */}
            {tags.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex flex-wrap gap-2 mt-12 pt-8 border-t border-gray-200"
              >
                <span className="text-sm text-gray-500 mr-2">Tags:</span>
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-700 text-sm rounded-full hover:bg-gray-200 transition-colors cursor-pointer"
                  >
                    <Tag className="w-3 h-3" />
                    {tag}
                  </span>
                ))}
              </motion.div>
            )}

            {/* Share Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-12 p-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl"
            >
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Enjoyed this article?</h3>
                  <p className="text-sm text-gray-500">Share it with your friends and colleagues</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={shareTwitter}
                    className="flex items-center gap-2 px-4 py-2 bg-[#1DA1F2] text-white text-sm font-medium rounded-full hover:bg-[#1a8cd8] transition-colors"
                  >
                    <Twitter className="w-4 h-4" />
                    Tweet
                  </button>
                  <button
                    onClick={shareLinkedIn}
                    className="flex items-center gap-2 px-4 py-2 bg-[#0A66C2] text-white text-sm font-medium rounded-full hover:bg-[#094d92] transition-colors"
                  >
                    <Linkedin className="w-4 h-4" />
                    Share
                  </button>
                  <button
                    onClick={copyLink}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-full hover:bg-gray-800 transition-colors"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Author Bio Card */}
            {post.author && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="mt-8 p-6 bg-white rounded-2xl border border-gray-100 shadow-sm"
              >
                <div className="flex items-start gap-4">
                  {post.author.image ? (
                    <Image
                      src={post.author.image}
                      alt={post.author.name || 'Author'}
                      width={64}
                      height={64}
                      className="rounded-full"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-xl shrink-0">
                      {post.author.name?.charAt(0) || 'A'}
                    </div>
                  )}
                  <div className="flex-1">
                    <p className="text-sm text-gray-500 mb-1">Written by</p>
                    <h4 className="font-bold text-gray-900 text-lg">{post.author.name}</h4>
                    {post.author.bio && (
                      <p className="text-gray-600 text-sm mt-2 line-clamp-2">{post.author.bio}</p>
                    )}
                    {post.author.handle && (
                      <Link
                        href={`/${post.author.handle}`}
                        className="inline-flex items-center gap-1 mt-3 text-sm text-blue-600 font-medium hover:underline"
                      >
                        View profile <ArrowRight className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </article>

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <section className="py-16 bg-white border-t border-gray-100">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900">More from {post.category}</h2>
                <Link
                  href="/blog"
                  className="text-sm font-medium text-blue-600 hover:underline hidden sm:block"
                >
                  View all posts →
                </Link>
              </div>
              <div className="grid md:grid-cols-3 gap-6">
                {relatedPosts.map((relatedPost, index) => (
                  <Link key={relatedPost.id} href={`/blog/${relatedPost.slug}`}>
                    <motion.article
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ y: -8 }}
                      className="group bg-[#fafafa] rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300"
                    >
                      {relatedPost.coverImage ? (
                        <div className="relative h-48 overflow-hidden">
                          <Image
                            src={relatedPost.coverImage}
                            alt={relatedPost.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                          <span className="absolute bottom-3 left-3 px-2 py-1 bg-white/90 text-xs font-medium rounded-full capitalize">
                            {relatedPost.category}
                          </span>
                        </div>
                      ) : (
                        <div className="h-48 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                          <span className="text-white/80 text-6xl font-bold">
                            {relatedPost.title.charAt(0)}
                          </span>
                        </div>
                      )}
                      <div className="p-5">
                        <h3 className="font-bold text-gray-900 text-lg mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                          {relatedPost.title}
                        </h3>
                        <p className="text-sm text-gray-500 line-clamp-2 mb-4">
                          {relatedPost.excerpt}
                        </p>
                        <div className="flex items-center gap-3">
                          {relatedPost.author?.image && (
                            <Image
                              src={relatedPost.author.image}
                              alt={relatedPost.author.name || ''}
                              width={24}
                              height={24}
                              className="rounded-full"
                            />
                          )}
                          <span className="text-xs text-gray-500">
                            {new Date(relatedPost.publishedAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        </div>
                      </div>
                    </motion.article>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Newsletter CTA */}
        <section className="py-16 bg-gradient-to-br from-gray-900 to-gray-800">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Stay in the loop
              </h2>
              <p className="text-gray-400 mb-8 max-w-xl mx-auto">
                Get the latest articles, tutorials, and product updates delivered straight to your inbox.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="w-full px-5 py-3 bg-white/10 border border-white/20 rounded-full text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button className="w-full sm:w-auto px-6 py-3 bg-white text-gray-900 font-semibold rounded-full hover:bg-gray-100 transition-colors whitespace-nowrap">
                  Subscribe
                </button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-8 bg-white border-t border-gray-100">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <Link href="/" className="text-xl font-bold text-gray-900">
                Vibez
              </Link>
              <div className="flex items-center gap-6 text-sm text-gray-500">
                <Link href="/blog" className="hover:text-gray-900 transition-colors">
                  Blog
                </Link>
                <Link href="/changelogs" className="hover:text-gray-900 transition-colors">
                  Changelog
                </Link>
                <Link href="/support" className="hover:text-gray-900 transition-colors">
                  Support
                </Link>
              </div>
              <div className="flex items-center gap-3">
                <p className="text-sm text-gray-400">
                  © {new Date().getFullYear()} Vibez
                </p>
                <VersionBadge />
              </div>
            </div>
          </div>
        </footer>

        {/* Scroll to Top Button */}
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: showScrollTop ? 1 : 0, scale: showScrollTop ? 1 : 0.8 }}
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 p-3 bg-gray-900 text-white rounded-full shadow-lg hover:bg-gray-800 transition-colors z-40"
          aria-label="Scroll to top"
        >
          <ChevronUp className="w-5 h-5" />
        </motion.button>
      </div>
    </>
  );
}
