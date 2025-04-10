import Head from 'next/head';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function Terms() {
  const [domain, setDomain] = useState('');

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const SectionTitle = ({ id, children }) => (
    <h2
      id={id}
      className="text-xl font-semibold text-gray-900 mb-4 group relative"
    >
      <span className="inline-block">{children}</span>
      <button
        onClick={() => copyToClipboard(`${window.location.origin}/terms#${id}`)}
        className="absolute right-0 opacity-0 group-hover:opacity-100 transition-opacity text-sm text-emerald-600 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 rounded px-2 py-1"
        aria-label={`Copy link to ${children}`}
      >
        <span aria-hidden="true">Copy link</span>
        <span className="sr-only">Copy link to section: {children}</span>
      </button>
    </h2>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-white"
    >
      <Head>
        <title>
          Terms of Service | {domain || process.env.NEXT_PUBLIC_APP_NAME}
        </title>
      </Head>

      {/* Navigation */}
      <nav className="relative flex items-center justify-between px-4 py-4 sm:py-6 mx-auto max-w-7xl sm:px-6">
        <Link
          className="flex items-center gap-2 font-bold text-base sm:text-xl"
          href="/"
        >
          <div className="h-[30px] w-[30px] sm:h-[35px] sm:w-[35px] bg-slate-900 rounded-xl shadow-lg" />
          <span>{domain}</span>
        </Link>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-8">
          Terms of Service
        </h1>
        <div className="prose prose-slate max-w-none">
          <p className="text-gray-600 mb-6">
            Last updated: {new Date().toLocaleDateString()}
          </p>

          <section className="mb-8">
            <SectionTitle id="agreement">1. Agreement to Terms</SectionTitle>
            <p className="text-gray-600 mb-4">
              By accessing or using {domain}, a service provided by PixelPulse
              Creations, LLC, a Missouri limited liability company, you agree to
              be bound by these Terms of Service and all applicable laws and
              regulations. If you disagree with any part of these terms, you are
              prohibited from using or accessing this service. These terms
              constitute a legally binding agreement between you and PixelPulse
              Creations, LLC.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Age Restriction:</strong> You must be at least 13 years
              old to use this service. By using this service, you represent and
              warrant that you are at least 13 years old.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Modification of Terms:</strong> We reserve the right to
              modify these terms at any time. Your continued use of the service
              following any changes constitutes your acceptance of the modified
              terms. We are not required to provide notice of changes, and your
              continued use after changes are posted constitutes acceptance.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Severability:</strong> If any provision of these Terms is
              found to be unenforceable or invalid, that provision shall be
              limited or eliminated to the minimum extent necessary so that
              these Terms shall otherwise remain in full force and effect and
              enforceable.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Waiver:</strong> No waiver of any term of these Terms
              shall be deemed a further or continuing waiver of such term or any
              other term, and our failure to assert any right or provision under
              these Terms shall not constitute a waiver of such right or
              provision.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="governing-law">
              2. Governing Law and Jurisdiction
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              These Terms shall be governed by and construed in accordance with
              the laws of the State of Missouri, without regard to its conflict
              of law provisions. Any legal action or proceeding arising under
              these Terms will be brought exclusively in the federal or state
              courts located in St. Louis County, Missouri, and you hereby
              irrevocably consent to the personal jurisdiction and venue
              therein.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Class Action Waiver:</strong> You agree that any claims
              must be brought in your individual capacity, and not as a
              plaintiff or class member in any purported class, collective, or
              representative proceeding. You waive any right to participate in
              any class action or class-wide arbitration.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Statute of Limitations:</strong> You agree that regardless
              of any statute or law to the contrary, any claim or cause of
              action arising out of or related to use of the service or these
              Terms must be filed within one (1) year after such claim or cause
              of action arose or be forever barred.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="arbitration">
              3. Arbitration Agreement
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              <strong>Mandatory Arbitration:</strong> Any dispute, claim, or
              controversy arising out of or relating to these Terms or the
              breach, termination, enforcement, interpretation, or validity
              thereof, including the determination of the scope or applicability
              of this agreement to arbitrate, shall be determined by arbitration
              in St. Louis County, Missouri before one arbitrator. The
              arbitration shall be administered by JAMS pursuant to its
              Comprehensive Arbitration Rules and Procedures. Judgment on the
              award may be entered in any court having jurisdiction.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Arbitration Costs:</strong> Each party shall bear its own
              costs and expenses and an equal share of the arbitrator's and
              administrative fees of arbitration. The prevailing party in any
              arbitration shall be entitled to an award of reasonable attorneys'
              fees and costs.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Arbitration Confidentiality:</strong> The arbitration
              proceedings and any award shall be confidential. The existence of
              any dispute and the fact that there is an arbitration proceeding
              shall be kept confidential.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Exceptions to Arbitration:</strong> Notwithstanding the
              foregoing, we may seek injunctive or other equitable relief to
              protect our intellectual property rights in any court of competent
              jurisdiction.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="intellectual-property">
              4. Intellectual Property Rights
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              <strong>Ownership:</strong> All content, features, and
              functionality of the service, including but not limited to text,
              graphics, logos, icons, images, audio clips, digital downloads,
              data compilations, software, and the design, selection, and
              arrangement thereof, are the exclusive property of PixelPulse
              Creations, LLC or its licensors and are protected by United States
              and international copyright, trademark, patent, trade secret, and
              other intellectual property or proprietary rights laws.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>License Grant:</strong> Subject to your compliance with
              these Terms, we grant you a limited, non-exclusive,
              non-transferable, non-sublicensable license to access and use the
              service for your personal or internal business purposes. This
              license does not include any right to:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>
                Resell or make commercial use of the service or its contents
              </li>
              <li>
                Collect and use any product listings, descriptions, or prices
              </li>
              <li>Make any derivative use of the service or its contents</li>
              <li>
                Download or copy account information for the benefit of another
                merchant
              </li>
              <li>
                Use data mining, robots, or similar data gathering and
                extraction tools
              </li>
            </ul>
            <p className="text-gray-600 mb-4">
              <strong>Digital Millennium Copyright Act (DMCA):</strong> We
              respect the intellectual property rights of others and expect our
              users to do the same. We have designated an agent to receive
              notifications of claimed copyright infringement. If you believe
              that your work has been copied in a way that constitutes copyright
              infringement, please provide our Copyright Agent with the
              following information:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>
                A physical or electronic signature of the copyright owner or
                authorized agent
              </li>
              <li>
                Identification of the copyrighted work claimed to have been
                infringed
              </li>
              <li>
                Identification of the material that is claimed to be infringing
              </li>
              <li>Your contact information</li>
              <li>
                A statement that you have a good faith belief that use of the
                material is not authorized
              </li>
              <li>
                A statement that the information in the notification is accurate
              </li>
            </ul>
            <p className="text-gray-600 mb-4">
              Our designated Copyright Agent for notice of claims of copyright
              infringement can be reached at:
            </p>
            <p className="text-gray-600 mb-4">
              Copyright Agent
              <br />
              PixelPulse Creations, LLC
              <br />
              <a
                href="mailto:legal@vibez.lol"
                className="text-emerald-600 hover:text-emerald-700"
              >
                legal@vibez.lol
              </a>
            </p>
            <p className="text-gray-600 mb-4">
              We will respond to notices of alleged copyright infringement that
              comply with applicable law and are properly provided to us. If you
              knowingly misrepresent that material or activity is infringing,
              you may be liable for damages.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="international-users">
              5. International Users
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              <strong>International Use:</strong> The service is controlled and
              operated from the United States. We make no representation that
              the service is appropriate or available for use in other
              locations. If you access the service from outside the United
              States, you do so at your own risk and are responsible for
              compliance with local laws.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Data Transfer:</strong> By using the service, you consent
              to the transfer of your information to the United States and other
              countries where we operate. We will implement appropriate
              safeguards for cross-border data transfers as required by
              applicable law, including but not limited to:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>Standard Contractual Clauses for EU/UK data transfers</li>
              <li>Compliance with the UK Data Protection Act 2018</li>
              <li>
                Implementation of technical and organizational security measures
              </li>
              <li>Regular review of data transfer mechanisms</li>
            </ul>
            <p className="text-gray-600 mb-4">
              <strong>International Disputes:</strong> Any dispute arising from
              or relating to the subject matter of these Terms shall be finally
              settled in St. Louis County, Missouri, in accordance with the
              Arbitration Agreement above. The United Nations Convention on
              Contracts for the International Sale of Goods shall not apply to
              these Terms.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="payment-terms">6. Payment Terms</SectionTitle>
            <p className="text-gray-600 mb-4">
              <strong>Payment Processing:</strong> All payments are processed
              through our third-party payment processors. By making a payment,
              you agree to the terms and conditions of our payment processors.
              We are not responsible for any issues arising from the payment
              process.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Refunds:</strong> All purchases are subject to our{' '}
              <Link
                href="/returns"
                className="text-emerald-600 hover:text-emerald-700"
              >
                Return & Refund Policy
              </Link>
              . Please review this policy carefully before making a purchase.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Taxes:</strong> You are responsible for all applicable
              taxes, duties, and other governmental charges. We may add
              applicable taxes to the price of purchases as required by law.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Subscription Terms:</strong> If you purchase a
              subscription:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>
                Your subscription will automatically renew unless cancelled
              </li>
              <li>
                You authorize us to charge your payment method for renewal
              </li>
              <li>You may cancel your subscription at any time</li>
              <li>
                No refunds will be provided for partial subscription periods
              </li>
            </ul>
          </section>

          <section className="mb-8">
            <SectionTitle id="accessibility">
              7. Accessibility and Language
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              <strong>Official Language:</strong> The official language of these
              Terms and all communications is English. Any translation is
              provided for convenience only and the English version shall
              prevail in case of any conflict.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Accessibility:</strong> We strive to make our service
              accessible to all users. If you encounter any accessibility
              issues, please contact our support team at{' '}
              <a
                href="mailto:support@vibez.lol"
                className="text-emerald-600 hover:text-emerald-700"
              >
                support@vibez.lol
              </a>
              . We will make reasonable efforts to address accessibility
              concerns.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="change-notifications">
              8. Change Notifications
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              <strong>Material Changes:</strong> We will make reasonable efforts
              to notify you of material changes to these Terms, our{' '}
              <Link
                href="/privacy"
                className="text-emerald-600 hover:text-emerald-700"
              >
                Privacy Policy
              </Link>
              , or our data practices. Such notification may be provided
              through:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>Email to the address associated with your account</li>
              <li>Notice on our website or service</li>
              <li>In-app notifications</li>
            </ul>
            <p className="text-gray-600 mb-4">
              <strong>Non-Material Changes:</strong> We reserve the right to
              make non-material changes without notice. Your continued use of
              the service after any changes constitutes your acceptance of the
              modified terms.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="childrens-privacy">
              9. Children's Privacy
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              <strong>Age Restriction:</strong> The service is not intended for
              children under 13 years of age. We do not knowingly collect
              personal information from children under 13. If you are a parent
              or guardian and believe your child has provided us with personal
              information, please contact us immediately at{' '}
              <a
                href="mailto:privacy@vibez.lol"
                className="text-emerald-600 hover:text-emerald-700"
              >
                privacy@vibez.lol
              </a>
              .
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Parental Consent:</strong> If you are between 13 and 18
              years of age, you represent that you have obtained parental
              consent to use the service. We reserve the right to request proof
              of such consent at any time.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>COPPA Compliance:</strong> We comply with the Children's
              Online Privacy Protection Act (COPPA). If we learn that we have
              collected personal information from a child under 13 without
              parental consent, we will delete that information as quickly as
              possible.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="user-representations">
              10. User Representations and Warranties
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              You represent and warrant that:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>You have the legal capacity to enter into these Terms</li>
              <li>
                You are not a minor in the jurisdiction in which you reside
              </li>
              <li>
                You will not use the service for any illegal or unauthorized
                purpose
              </li>
              <li>
                Your use of the service will not violate any applicable law or
                regulation
              </li>
              <li>
                All information you provide is accurate, current, and complete
              </li>
              <li>
                You will maintain the security of your account credentials
              </li>
              <li>
                You will not use the service in any way that could damage,
                disable, overburden, or impair the service
              </li>
              <li>
                You will not attempt to gain unauthorized access to any portion
                of the service
              </li>
              <li>
                You will not interfere with any other user's use and enjoyment
                of the service
              </li>
              <li>
                You will not use the service to distribute unsolicited
                commercial messages
              </li>
              <li>
                You will not use the service to collect or harvest any
                information about other users
              </li>
              <li>
                You will not use the service to create a competing service
              </li>
            </ul>
          </section>

          <section className="mb-8">
            <SectionTitle id="third-party">
              11. Third-Party Services and Links
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              The service may contain links to third-party websites or services
              that are not owned or controlled by us. We have no control over,
              and assume no responsibility for, the content, privacy policies,
              or practices of any third-party websites or services. You further
              acknowledge and agree that we shall not be responsible or liable,
              directly or indirectly, for any damage or loss caused or alleged
              to be caused by or in connection with the use of or reliance on
              any such content, goods, or services available on or through any
              such websites or services.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Third-Party Integration:</strong> We may integrate with
              third-party services, and you acknowledge that your use of such
              services is subject to their respective terms and conditions. We
              are not responsible for any issues arising from your use of
              third-party services.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="force-majeure">12. Force Majeure</SectionTitle>
            <p className="text-gray-600 mb-4">
              We shall not be liable for any failure to perform our obligations
              hereunder where such failure results from any cause beyond our
              reasonable control, including, without limitation, mechanical,
              electronic, or communications failure or degradation, acts of God,
              natural disasters, war, terrorism, riots, embargoes, acts of civil
              or military authorities, fire, floods, accidents, strikes, or
              shortages of transportation facilities, fuel, energy, labor, or
              materials.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="assignment">13. Assignment</SectionTitle>
            <p className="text-gray-600 mb-4">
              These Terms, and any rights and licenses granted hereunder, may
              not be transferred or assigned by you, but may be assigned by us
              without restriction. Any attempted transfer or assignment in
              violation hereof shall be null and void.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="entire-agreement">
              14. Entire Agreement
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              These Terms, together with our{' '}
              <Link
                href="/privacy"
                className="text-emerald-600 hover:text-emerald-700"
              >
                Privacy Policy
              </Link>{' '}
              and{' '}
              <Link
                href="/data-sharing"
                className="text-emerald-600 hover:text-emerald-700"
              >
                Data Sharing Policy
              </Link>
              , constitute the entire agreement between you and us regarding the
              use of the service. Our failure to exercise or enforce any right
              or provision of these Terms shall not operate as a waiver of such
              right or provision.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="use-license">15. Use License</SectionTitle>
            <p className="text-gray-600 mb-4">
              We grant you a personal, non-exclusive, non-transferable, limited
              license to use {domain} for personal or business purposes in
              accordance with these Terms. This license is subject to the
              following restrictions:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>You may not modify or copy any materials</li>
              <li>You may not use the materials for any commercial purpose</li>
              <li>
                You may not attempt to decompile or reverse engineer any
                software
              </li>
              <li>You may not remove any copyright or proprietary notations</li>
              <li>You may not transfer the materials to another person</li>
              <li>
                You may not use the service in any way that could damage,
                disable, overburden, or impair the service
              </li>
            </ul>
          </section>

          <section className="mb-8">
            <SectionTitle id="user-account">16. User Account</SectionTitle>
            <p className="text-gray-600 mb-4">You are responsible for:</p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>
                Maintaining the confidentiality of your account credentials
              </li>
              <li>All activities that occur under your account</li>
              <li>
                Notifying us immediately of any unauthorized use of your account
              </li>
              <li>
                Ensuring your account information is accurate and up-to-date
              </li>
              <li>
                Maintaining the security of your account and promptly reporting
                any security breaches
              </li>
              <li>Complying with all applicable laws and regulations</li>
            </ul>
            <p className="text-gray-600 mb-4">
              <strong>Account Security:</strong> You acknowledge that you are
              solely responsible for maintaining the confidentiality of your
              password and for all activities that occur under your account. We
              are not liable for any loss or damage arising from your failure to
              comply with this security obligation.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="domain-partnership">
              17. Domain Partnership and Shared Accounts
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              <strong>Multi-Domain Account Network:</strong> By registering on{' '}
              {domain}, you explicitly agree to the terms outlined in our{' '}
              <Link
                href="/data-sharing"
                className="text-emerald-600 hover:text-emerald-700"
              >
                Data Sharing Policy
              </Link>
              . This includes but is not limited to:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>Sharing your account across our network of domains</li>
              <li>Processing your data in any jurisdiction where we operate</li>
              <li>
                Consenting to cross-border data transfers as necessary for
                service operation
              </li>
            </ul>
          </section>

          <section className="mb-8">
            <SectionTitle id="acceptable-use">18. Acceptable Use</SectionTitle>
            <p className="text-gray-600 mb-4">You agree not to:</p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>
                Use the service for any illegal purposes or in violation of any
                laws
              </li>
              <li>Share inappropriate, harmful, or malicious content</li>
              <li>
                Attempt to gain unauthorized access to our systems or other
                users' accounts
              </li>
              <li>Interfere with other users' use of the service</li>
              <li>
                Use the service to spread malware, viruses, or other harmful
                code
              </li>
              <li>
                Engage in any activity that could harm our infrastructure or
                systems
              </li>
              <li>
                Use automated means to access the service without our permission
              </li>
              <li>
                Impersonate any person or entity or falsely state your
                affiliation
              </li>
              <li>
                Collect or harvest any information from the service without
                authorization
              </li>
              <li>
                Engage in any activity that could damage our reputation or
                goodwill
              </li>
              <li>
                Use the service for any commercial purposes without our express
                written consent
              </li>
              <li>
                Engage in any form of data mining, scraping, or harvesting
              </li>
              <li>Circumvent any security measures or access controls</li>
              <li>Use the service to violate any third-party rights</li>
              <li>Engage in any form of network attack or exploitation</li>
              <li>Use the service to distribute unsolicited communications</li>
              <li>
                Engage in any form of competitive analysis or benchmarking
              </li>
              <li>
                Use the service in any way that could create liability for us
              </li>
              <li>
                Attempt to reverse engineer, decompile, or disassemble any part
                of the service
              </li>
              <li>Use the service to create a competing service</li>
            </ul>
            <p className="text-gray-600 mb-4">
              <strong>Monitoring and Enforcement:</strong> We reserve the right
              to monitor your use of the service and take any action we deem
              appropriate, including but not limited to terminating your
              account, if we believe you have violated these terms or applicable
              laws. We may also report any illegal activity to law enforcement
              authorities.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="content-guidelines">
              19. Content Guidelines
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              You are solely responsible for all content you post, upload, or
              otherwise make available through the service. Content must not:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>Violate any laws, regulations, or third-party rights</li>
              <li>Infringe on intellectual property rights</li>
              <li>Contain harmful or malicious code</li>
              <li>Include inappropriate or adult content</li>
              <li>Promote hate speech, discrimination, or violence</li>
              <li>Contain false or misleading information</li>
              <li>Include spam or unsolicited promotional content</li>
              <li>Contain personal information of others without consent</li>
              <li>Be defamatory, libelous, or threatening</li>
              <li>Promote illegal activities</li>
              <li>Contain viruses, worms, or other malicious code</li>
              <li>Include unauthorized advertising or promotional materials</li>
              <li>Contain confidential or proprietary information</li>
              <li>Include content that could harm minors</li>
              <li>Contain content that could create liability for us</li>
              <li>Include content that could damage our reputation</li>
              <li>Contain content that could interfere with the service</li>
              <li>Include content that could harm other users</li>
            </ul>
            <p className="text-gray-600 mb-4">
              <strong>Content Moderation:</strong> We reserve the right to
              remove any content that violates these guidelines or that we
              otherwise find objectionable. We are not responsible for any
              content posted by users and do not guarantee the accuracy,
              integrity, or quality of such content. We may also report illegal
              content to law enforcement authorities.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Content License:</strong> By posting content on our
              service, you grant us a worldwide, non-exclusive, royalty-free,
              sublicensable, and transferable license to use, reproduce,
              distribute, prepare derivative works of, display, and perform the
              content in connection with the service and our business. This
              license continues even if you stop using our service.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="service-modifications">
              20. Service Modifications
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              We reserve the right to modify or discontinue the service at any
              time, with or without notice. We shall not be liable to you or any
              third party for any modification, suspension, or discontinuance of
              the service. We may also impose limits on certain features or
              restrict your access to parts or all of the service without notice
              or liability.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Service Availability:</strong> We do not guarantee that
              the service will be available at all times or that it will be free
              from errors or interruptions. We may perform maintenance on the
              service at any time, which may result in interruptions or delays.
              We are not responsible for any loss or damage resulting from
              service interruptions or delays.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Feature Changes:</strong> We may add, modify, or remove
              features at any time without notice. We are not obligated to
              maintain or support any particular feature or functionality.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="termination">21. Termination</SectionTitle>
            <p className="text-gray-600 mb-4">
              <strong>Our Rights:</strong> We reserve the absolute right to
              suspend, terminate, or delete any user account, or remove any
              content, at any time and for any reason, without prior notice or
              explanation. This includes but is not limited to:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>Immediate suspension or termination of your account</li>
              <li>Removal or deletion of any content you have posted</li>
              <li>
                Restriction of access to any or all features of the service
              </li>
              <li>
                Permanent deletion of your account and all associated data
              </li>
              <li>Blocking of your IP address or device</li>
              <li>Prevention of future account creation</li>
            </ul>
            <p className="text-gray-600 mb-4">
              <strong>No Right to Appeal:</strong> Our decisions regarding
              account suspension, termination, or content removal are final and
              not subject to appeal. We are under no obligation to provide
              reasons for our actions or to engage in any discussion regarding
              such decisions.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>No Liability:</strong> We shall not be liable to you or
              any third party for any suspension, termination, or deletion of
              your account or content, regardless of the reason or lack thereof.
              You acknowledge that we have no obligation to maintain or provide
              any of your data or content, and we may delete or destroy all such
              data and content at any time.
            </p>
            <p className="text-gray-600 mb-4">
              We may terminate or suspend your account immediately, without
              prior notice or liability, for any reason, including but not
              limited to:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>Breach of these Terms</li>
              <li>Violation of applicable laws or regulations</li>
              <li>Engaging in fraudulent or illegal activities</li>
              <li>Creating risk or possible legal exposure for us</li>
              <li>Failure to pay any fees owed</li>
              <li>Extended periods of inactivity</li>
              <li>Providing false or misleading information</li>
              <li>Attempting to circumvent our security measures</li>
              <li>Engaging in abusive or disruptive behavior</li>
              <li>Violating the rights of other users</li>
              <li>Using the service in a way that could harm our business</li>
              <li>Engaging in any activity that could damage our reputation</li>
            </ul>
            <p className="text-gray-600 mb-4">
              Upon termination, your right to use the service will immediately
              cease. We may delete or deactivate your account and all related
              information and files. We are not liable to you or any third party
              for termination of your account or access to the service.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Survival:</strong> The following sections shall survive
              termination: Content License, Limitation of Liability,
              Indemnification, and any other provisions that by their nature
              should survive.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="limitation-liability">
              22. Limitation of Liability
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              To the maximum extent permitted by law, in no event shall
              PixelPulse Creations, LLC, nor its directors, employees, partners,
              agents, suppliers, or affiliates, be liable for any indirect,
              incidental, special, consequential or punitive damages, including
              without limitation:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>
                Loss of profits, data, use, goodwill, or other intangible losses
              </li>
              <li>Costs of procurement of substitute goods or services</li>
              <li>Business interruption or loss of business information</li>
              <li>Errors, mistakes, or inaccuracies in content</li>
              <li>
                Personal injury or property damage resulting from your use of
                the service
              </li>
              <li>
                Unauthorized access to or use of our servers and/or personal
                information
              </li>
              <li>
                Interruption or cessation of transmission to or from the service
              </li>
              <li>
                Bugs, viruses, trojan horses, or the like that may be
                transmitted through the service
              </li>
              <li>
                Loss or damage incurred as a result of your use of any content
                posted or made available through the service
              </li>
              <li>
                Loss or damage incurred as a result of your reliance on the
                accuracy, completeness, or usefulness of any content
              </li>
              <li>
                Loss or damage incurred as a result of any changes we make to
                the service
              </li>
              <li>
                Loss or damage incurred as a result of any permanent or
                temporary interruption in the provision of the service
              </li>
              <li>
                Loss or damage incurred as a result of the deletion of,
                corruption of, or failure to store any content
              </li>
              <li>
                Loss or damage incurred as a result of your failure to keep your
                password or account details secure
              </li>
              <li>
                Loss or damage incurred as a result of your failure to provide
                accurate account information
              </li>
            </ul>
            <p className="text-gray-600 mb-4">
              <strong>Disclaimer of Warranties:</strong> The service is provided
              "as is" and "as available" without any warranties of any kind,
              either express or implied, including but not limited to implied
              warranties of merchantability, fitness for a particular purpose,
              or non-infringement. We do not warrant that the service will be
              uninterrupted, timely, secure, or error-free, or that defects will
              be corrected.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Indemnification:</strong> You agree to defend, indemnify,
              and hold harmless PixelPulse Creations, LLC and its licensees and
              licensors, and their employees, contractors, agents, officers, and
              directors, from and against any and all claims, damages,
              obligations, losses, liabilities, costs or debt, and expenses
              arising from:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>Your use of and access to the service</li>
              <li>Your violation of any term of these Terms</li>
              <li>
                Your violation of any third-party right, including without
                limitation any copyright, property, or privacy right
              </li>
              <li>
                Any claim that your content caused damage to a third party
              </li>
              <li>
                Any claim that your use of the service caused damage to a third
                party
              </li>
              <li>Any claim arising from your breach of these Terms</li>
              <li>
                Any claim arising from your violation of applicable laws or
                regulations
              </li>
              <li>
                Any claim arising from your negligence or willful misconduct
              </li>
            </ul>
          </section>

          <section className="mb-8">
            <SectionTitle id="contact">23. Contact and Security</SectionTitle>
            <p className="text-gray-600 mb-4">
              If you have any questions about these Terms, please contact us at{' '}
              <a
                href="mailto:legal@vibez.lol"
                className="text-emerald-600 hover:text-emerald-700"
                aria-label=" Email legal at legal@vibez.lol "
              >
                legal@vibez.lol
              </a>
              .
            </p>
            <p className="text-gray-600 mb-4">
              <strong>No Guarantee of Response:</strong> While we strive to
              respond to all inquiries, we make no guarantee that we will
              respond to any particular inquiry or within any specific
              timeframe.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Security Concerns:</strong> If you believe you have found
              a security vulnerability, please email us at{' '}
              <a
                href="mailto:security@vibez.lol"
                className="text-emerald-600 hover:text-emerald-700"
                aria-label=" Email security at security@vibez.lol "
              >
                security@vibez.lol
              </a>
              .
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Related Policies:</strong> These Terms should be read in
              conjunction with our{' '}
              <Link
                href="/privacy"
                className="text-emerald-600 hover:text-emerald-700"
                aria-label=" Read our Privacy Policy "
              >
                Privacy Policy
              </Link>{' '}
              and{' '}
              <Link
                href="/data-sharing"
                className="text-emerald-600 hover:text-emerald-700"
                aria-label=" Read our Data Sharing Policy "
              >
                Data Sharing Policy
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </motion.div>
  );
}
