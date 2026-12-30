import React from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { motion } from 'framer-motion';
import { FileText, Scale, Users, Shield, AlertCircle, Mail } from 'lucide-react';
import AlienTag from '@/components/alien/AlienTag';
import { Link } from 'react-router-dom';

const TermsOfService = () => {
  const { tr } = useLanguage();
  return (
    <div className="min-h-screen py-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
          {/* Header */}
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-4">
              <AlienTag color="gold">{tr("LEGAL")}</AlienTag>
              <AlienTag color="muted">{tr("TERMS OF SERVICE")}</AlienTag>
            </div>
            <div className="flex items-center gap-4 mb-2">
              <div className="p-3 border border-af-border">
                <Scale className="h-8 w-8 text-alien-gold" />
              </div>
              <h1 className="text-4xl lg:text-5xl font-bold text-alien-gold font-nasalization af-heading-underline inline-block">
                {tr("Terms of Service")}{' '}</h1>
            </div>
            <p className="af-prose text-alien-green text-lg mt-4">{tr("Last Updated: October 2026")}</p>
          </div>

          {/* Content */}
          <div className="border border-af-border bg-af-surface/20 p-6 md:p-8 space-y-8">

            <section>
              <div className="flex items-center gap-3 mb-4">
                <FileText className="h-5 w-5 text-alien-gold" />
                <h2 className="text-xl font-bold text-alien-gold font-nasalization">{tr("Acceptance of Terms")}</h2>
              </div>
              <p className="text-gray-200 leading-relaxed">
                {tr("By accessing or using the AlienFlowSpace DAO website, services, and decentralized applications, you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, you must not use our services. These terms constitute a legally binding agreement between you and AlienFlowSpace DAO.")}{' '}</p>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <Users className="h-5 w-5 text-alien-gold" />
                <h2 className="text-xl font-bold text-alien-gold font-nasalization">{tr("Eligibility & Participation")}</h2>
              </div>
              <div className="space-y-4 text-gray-200">
                <p className="leading-relaxed">
                  {tr("You must be at least 18 years old or the age of legal majority in your jurisdiction to use our services. By participating in the DAO, you represent and warrant that:")}{' '}</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>{tr("You have the legal capacity to enter into binding agreements")}</li>
                  <li>{tr("You are not prohibited from using our services under applicable laws")}</li>
                  <li>{tr("You are not located in a jurisdiction subject to comprehensive sanctions")}</li>
                  <li>{tr("You understand the risks associated with blockchain and cryptocurrency transactions")}</li>
                  <li>{tr("You are responsible for your own wallet security and private keys")}</li>
                </ul>
              </div>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <AlertCircle className="h-5 w-5 text-alien-gold" />
                <h2 className="text-xl font-bold text-alien-gold font-nasalization">{tr("No Financial Advice")}</h2>
              </div>
              <p className="text-gray-200 leading-relaxed">
                {tr("All content provided by AlienFlowSpace DAO is for informational and educational purposes only. Nothing on this website constitutes financial, investment, legal, or tax advice. Cryptocurrency and blockchain-based assets carry significant risk, including total loss of value. You should consult qualified professionals before making any investment decisions. Never invest more than you can afford to lose.")}{' '}</p>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <Shield className="h-5 w-5 text-alien-gold" />
                <h2 className="text-xl font-bold text-alien-gold font-nasalization">{tr("DAO Governance & Smart Contracts")}</h2>
              </div>
              <div className="space-y-4 text-gray-200">
                <p className="leading-relaxed">
                  {tr("AlienFlowSpace DAO operates through smart contracts deployed on the Polygon blockchain. By interacting with our governance system, you acknowledge that:")}{' '}</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>{tr("Smart contract transactions are irreversible and immutable once confirmed")}</li>
                  <li>{tr("Governance decisions are executed on-chain and cannot be reversed")}</li>
                  <li>{tr("You are solely responsible for reviewing and understanding proposals before voting")}</li>
                  <li>{tr("Smart contracts may contain bugs or vulnerabilities despite auditing efforts")}</li>
                  <li>{tr("The DAO is not liable for losses resulting from smart contract failures")}</li>
                </ul>
              </div>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <FileText className="h-5 w-5 text-alien-gold" />
                <h2 className="text-xl font-bold text-alien-gold font-nasalization">{tr("Acceptable Use")}</h2>
              </div>
              <div className="space-y-4 text-gray-200">
                <p className="leading-relaxed">{tr("You agree not to:")}</p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>{tr("Use our services for any illegal or unauthorized purpose")}</li>
                  <li>{tr("Attempt to disrupt, hack, or compromise our website or smart contracts")}</li>
                  <li>{tr("Submit malicious or fraudulent governance proposals")}</li>
                  <li>{tr("Use bots, scripts, or automated systems to manipulate voting")}</li>
                  <li>{tr("Impersonate other users or misrepresent your affiliation with the DAO")}</li>
                  <li>{tr("Distribute malware, spam, or harmful content through our platforms")}</li>
                  <li>{tr("Violate any applicable local, national, or international law")}</li>
                </ul>
              </div>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <Scale className="h-5 w-5 text-alien-gold" />
                <h2 className="text-xl font-bold text-alien-gold font-nasalization">{tr("Limitation of Liability")}</h2>
              </div>
              <p className="text-gray-200 leading-relaxed">
                {tr("AlienFlowSpace DAO, its contributors, and community members shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, or digital assets, arising from your use of or inability to use our services. The DAO is a decentralized entity and does not have a central operator that can be held liable for on-chain decisions made through governance.")}{' '}</p>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <FileText className="h-5 w-5 text-alien-gold" />
                <h2 className="text-xl font-bold text-alien-gold font-nasalization">{tr("Intellectual Property")}</h2>
              </div>
              <p className="text-gray-200 leading-relaxed">
                {tr("The AlienFlowSpace DAO brand, logo, website content, and design are provided under applicable licenses. Smart contract code may be open-source under specific license terms. Community contributions are governed by the DAO's intellectual property policies as approved through governance.")}{' '}</p>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <AlertCircle className="h-5 w-5 text-alien-gold" />
                <h2 className="text-xl font-bold text-alien-gold font-nasalization">{tr("Dispute Resolution")}</h2>
              </div>
              <p className="text-gray-200 leading-relaxed">
                {tr("Disputes arising from these Terms shall be resolved through good-faith community mediation within the DAO governance framework. If mediation fails, disputes shall be resolved through binding arbitration in accordance with applicable cryptocurrency and blockchain dispute resolution practices.")}{' '}</p>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <Mail className="h-5 w-5 text-alien-gold" />
                <h2 className="text-xl font-bold text-alien-gold font-nasalization">{tr("Contact")}</h2>
              </div>
              <p className="text-gray-200 leading-relaxed">
                {tr("For questions about these Terms of Service, please contact us at:")}{' '}</p>
              <div className="mt-4 p-4 border border-af-border bg-af-surface/30">
                <p className="af-prose text-alien-gold font-semibold">{tr("Email: contact@alienflow.space")}</p>
                <p className="text-gray-300 text-sm mt-1">{tr("Telegram: t.me/AlienFlow")}</p>
              </div>
            </section>

            <section className="border-t border-af-border-hairline pt-6 space-y-3">
              <p className="text-gray-300 text-sm leading-relaxed">
                {tr("These Terms may be updated through DAO governance proposals. Changes become effective immediately upon approval and publication. Continued use of our services constitutes acceptance of updated Terms.")}{' '}</p>
              <p className="text-alien-gold/70 text-sm">
                {tr("See also:")}{' '}<Link to="/privacy-policy" className="text-alien-gold hover:underline">{tr("Privacy &amp; Cookie Policy")}</Link>
              </p>
            </section>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default TermsOfService;
