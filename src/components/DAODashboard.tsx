import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, TrendingUp, FileText, Clock, RefreshCw, ExternalLink } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { useLanguage } from '@/i18n/LanguageContext';

const DAOS = [
  {
    name: 'AlienFlowSpace DAO',
    address: '0xCA497d631DB260ebFFF4bA71AEAc3201ae972a77',
    url: 'https://app.aragon.org/dao/polygon-mainnet/0xCA497d631DB260ebFFF4bA71AEAc3201ae972a77/dashboard',
    token: '$AFS',
  },
  {
    name: 'Alien69Flow DAO',
    address: '0x2A1F32A807b3f8a43F9473C1FA7d11881A579b16',
    url: 'https://app.aragon.org/dao/polygon-mainnet/0x2A1F32A807b3f8a43F9473C1FA7d11881A579b16/dashboard',
    token: '$A69F',
  },
];

const DOCS_URL = 'https://alienflowspace.gitbook.io/DAO';

/**
 * DAO overview.
 *
 * Governance numbers, treasury balances and proposals are live on Aragon, not
 * on this page. The cards below keep the original layout and link to the real
 * DAO apps instead of showing fixed sample figures.
 */
const DAODashboard: React.FC = () => {
  const { t } = useLanguage();
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-alien-green font-nasalization mb-2">
            {t('dao.title')}
          </h2>
          <p className="text-gray-400 text-sm">
            {t('dao.live')}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {DAOS.map((dao) => (
            <Button
              key={dao.address}
              asChild
              className="bg-alien-gold/20 hover:bg-alien-gold/30 text-alien-gold border border-alien-gold/50 text-xs"
              size="sm"
            >
              <a href={dao.url} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('cta_click', { cta: 'dao_open', page: 'conetworking', dao: dao.name })}>
                <ExternalLink className="h-3 w-3 mr-1" />
                {dao.name}
              </a>
            </Button>
          ))}
          <Button
            asChild
            className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 border border-blue-500/50 text-xs"
            size="sm"
          >
            <a href={DOCS_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('cta_click', { cta: 'dao_docs', page: 'conetworking' })}>
              <ExternalLink className="h-3 w-3 mr-1" />
              {t('dao.docs')}
            </a>
          </Button>
          <Button
            onClick={() => window.location.reload()}
            className="bg-alien-green/20 hover:bg-alien-green/30 text-alien-green border border-alien-green/50"
            size="sm"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            {t('dao.refresh')}
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-alien-space-dark/80 backdrop-blur-md border-alien-gold/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-400 flex items-center gap-2">
              <Users className="h-4 w-4" />
              {t('dao.stat.daos')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-alien-gold font-nasalization">
              {DAOS.length}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              AlienFlowSpace · Alien69Flow
            </p>
          </CardContent>
        </Card>

        <Card className="bg-alien-space-dark/80 backdrop-blur-md border-alien-green/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-400 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              {t('dao.stat.tokens')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-alien-green font-nasalization">
              $AFS · $A69F
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {t('dao.stat.oneToken')}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-alien-space-dark/80 backdrop-blur-md border-alien-gold/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-400 flex items-center gap-2">
              <FileText className="h-4 w-4" />
              {t('dao.stat.proposals')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-alien-gold font-nasalization">
              Aragon
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {t('dao.stat.liveApp')}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-alien-space-dark/80 backdrop-blur-md border-alien-green/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-400 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              {t('dao.stat.network')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-alien-green font-nasalization">
              Polygon
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {t('dao.stat.networkNote')}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Treasury & Voting Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-alien-space-dark/80 backdrop-blur-md border-alien-gold/30">
          <CardHeader>
            <CardTitle className="text-alien-gold font-nasalization">
              {t('dao.treasury')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-gray-300 leading-relaxed">
              {t('dao.treasuryNote')}
            </p>
            {DAOS.map((dao) => (
              <a
                key={dao.address}
                href={dao.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 border border-alien-gold/20 p-3 text-sm hover:border-alien-gold/40 transition-colors"
              >
                <span className="text-gray-300">{dao.name}</span>
                <span className="text-alien-gold font-nasalization">{dao.token}</span>
              </a>
            ))}
          </CardContent>
        </Card>

        <Card className="bg-alien-space-dark/80 backdrop-blur-md border-alien-green/30">
          <CardHeader>
            <CardTitle className="text-alien-green font-nasalization">
              {t('dao.voting')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-gray-300 leading-relaxed">
              {t('dao.votingNote')}
            </p>
            {DAOS.map((dao) => (
              <a
                key={dao.address}
                href={dao.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('cta_click', { cta: 'dao_open_card', page: 'conetworking', dao: dao.name })}
                className="flex items-center justify-between gap-3 border border-alien-green/20 p-3 text-sm hover:border-alien-green/40 transition-colors"
              >
                <span className="text-gray-300">{dao.name}</span>
                <ExternalLink className="h-4 w-4 text-alien-green" aria-hidden="true" />
              </a>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Proposals */}
      <Card className="bg-alien-space-dark/80 backdrop-blur-md border-alien-gold/30">
        <CardHeader>
          <CardTitle className="text-alien-gold font-nasalization">
            {t('dao.proposals')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-gray-300 leading-relaxed">
            {t('dao.proposalsNote')}
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <Button
              asChild
              className="bg-alien-gold/20 hover:bg-alien-gold/30 text-alien-gold border border-alien-gold/50 text-xs"
              size="sm"
            >
              <a href={DAOS[0].url} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('cta_click', { cta: 'dao_view_proposals', page: 'conetworking' })}>
                <ExternalLink className="h-3 w-3 mr-1" />
                {t('dao.viewProposals')}
              </a>
            </Button>
            <Button
              asChild
              className="bg-alien-green/20 hover:bg-alien-green/30 text-alien-green border border-alien-green/50 text-xs"
              size="sm"
            >
              <a href={DOCS_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('cta_click', { cta: 'dao_read_docs', page: 'conetworking' })}>
                <ExternalLink className="h-3 w-3 mr-1" />
                {t('dao.readDocs')}
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DAODashboard;
