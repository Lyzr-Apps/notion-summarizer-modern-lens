'use client'

import { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { FiSearch, FiRefreshCw, FiTag, FiCheckSquare, FiX, FiMaximize2, FiClock, FiCheckCircle } from 'react-icons/fi'

// Theme variables - Paper Stationery aesthetic
const THEME_VARS = {
  '--background': '40 30% 96%',
  '--foreground': '30 25% 18%',
  '--card': '40 35% 98%',
  '--card-foreground': '30 25% 18%',
  '--popover': '40 40% 99%',
  '--popover-foreground': '30 25% 18%',
  '--primary': '25 55% 40%',
  '--primary-foreground': '40 30% 98%',
  '--secondary': '40 25% 90%',
  '--secondary-foreground': '30 25% 22%',
  '--accent': '15 60% 45%',
  '--accent-foreground': '40 30% 98%',
  '--destructive': '0 65% 50%',
  '--destructive-foreground': '40 30% 98%',
  '--muted': '40 20% 88%',
  '--muted-foreground': '30 15% 45%',
  '--border': '35 25% 82%',
  '--input': '35 20% 75%',
  '--ring': '25 55% 40%',
  '--sidebar-background': '40 28% 94%',
  '--sidebar-foreground': '30 25% 18%',
  '--sidebar-border': '35 22% 85%',
  '--sidebar-primary': '25 55% 40%',
  '--sidebar-primary-foreground': '40 30% 98%',
  '--sidebar-accent': '40 22% 88%',
  '--sidebar-accent-foreground': '30 25% 18%',
  '--radius': '0.5rem',
} as React.CSSProperties

// TypeScript interfaces matching the response schema
interface Summary {
  pageTitle: string
  pageId: string
  mainTopics: string[]
  keyPoints: string[]
  actionItems: string[]
  timestamp: string
}

interface AgentResponse {
  summaries: Summary[]
}

// Agent Configuration
const AGENT_ID = '698dada318710d9bfc49aacc'
const AGENT_NAME = 'Notion Summarizer Agent'

// Helper: Format timestamp
function formatTimestamp(isoString: string): string {
  if (!isoString) return 'Unknown date'
  try {
    const date = new Date(isoString)
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch {
    return 'Invalid date'
  }
}

// Component: Summary Card
function SummaryCard({
  summary,
  onViewDetails
}: {
  summary: Summary
  onViewDetails: () => void
}) {
  const topics = Array.isArray(summary?.mainTopics) ? summary.mainTopics : []
  const actionItemCount = Array.isArray(summary?.actionItems) ? summary.actionItems.length : 0
  const timestamp = summary?.timestamp ?? ''

  return (
    <div className="bg-card border border-border rounded-lg p-6 shadow-md hover:shadow-lg transition-all duration-300">
      <div className="space-y-4">
        {/* Page Title */}
        <h3 className="font-serif font-semibold text-xl text-card-foreground leading-relaxed">
          {summary?.pageTitle ?? 'Untitled Page'}
        </h3>

        {/* Main Topics */}
        {topics.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {topics.slice(0, 4).map((topic, idx) => (
              <div
                key={idx}
                className="inline-flex items-center gap-1 px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm font-medium"
              >
                <FiTag className="w-3 h-3" />
                <span>{topic}</span>
              </div>
            ))}
            {topics.length > 4 && (
              <div className="inline-flex items-center px-3 py-1 bg-muted text-muted-foreground rounded-full text-sm font-medium">
                +{topics.length - 4} more
              </div>
            )}
          </div>
        )}

        {/* Action Items Badge */}
        {actionItemCount > 0 && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-accent text-accent-foreground rounded-lg text-sm font-medium">
            <FiCheckSquare className="w-4 h-4" />
            <span>{actionItemCount} action {actionItemCount === 1 ? 'item' : 'items'}</span>
          </div>
        )}

        {/* Timestamp */}
        {timestamp && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <FiClock className="w-3 h-3" />
            <span>{formatTimestamp(timestamp)}</span>
          </div>
        )}

        {/* View Details Button */}
        <button
          onClick={onViewDetails}
          className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-all duration-200"
        >
          <FiMaximize2 className="w-4 h-4" />
          <span>View Details</span>
        </button>
      </div>
    </div>
  )
}

// Component: Detail Modal
function DetailModal({
  summary,
  onClose
}: {
  summary: Summary | null
  onClose: () => void
}) {
  if (!summary) return null

  const mainTopics = Array.isArray(summary?.mainTopics) ? summary.mainTopics : []
  const keyPoints = Array.isArray(summary?.keyPoints) ? summary.keyPoints : []
  const actionItems = Array.isArray(summary?.actionItems) ? summary.actionItems : []

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-popover border border-border rounded-lg shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-popover border-b border-border px-6 py-4 flex items-start justify-between">
          <div className="flex-1">
            <h2 className="font-serif font-bold text-2xl text-popover-foreground leading-relaxed">
              {summary?.pageTitle ?? 'Untitled Page'}
            </h2>
            {summary?.timestamp && (
              <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                <FiClock className="w-4 h-4" />
                <span>{formatTimestamp(summary.timestamp)}</span>
              </div>
            )}
          </div>
          <button
            onClick={onClose}
            className="ml-4 p-2 hover:bg-muted rounded-lg transition-colors"
          >
            <FiX className="w-5 h-5 text-popover-foreground" />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-6 space-y-6">
          {/* Main Topics Section */}
          {mainTopics.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-serif font-semibold text-lg text-popover-foreground flex items-center gap-2">
                <FiTag className="w-5 h-5 text-primary" />
                Main Topics
              </h3>
              <ul className="space-y-2 ml-7">
                {mainTopics.map((topic, idx) => (
                  <li key={idx} className="text-sm text-popover-foreground leading-relaxed list-disc">
                    {topic}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Key Points Section */}
          {keyPoints.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-serif font-semibold text-lg text-popover-foreground flex items-center gap-2">
                <FiCheckCircle className="w-5 h-5 text-primary" />
                Key Points
              </h3>
              <ul className="space-y-2 ml-7">
                {keyPoints.map((point, idx) => (
                  <li key={idx} className="text-sm text-popover-foreground leading-relaxed list-disc">
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Action Items Section */}
          {actionItems.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-serif font-semibold text-lg text-popover-foreground flex items-center gap-2">
                <FiCheckSquare className="w-5 h-5 text-accent" />
                Action Items
              </h3>
              <div className="space-y-2 ml-7">
                {actionItems.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="mt-0.5 w-4 h-4 border-2 border-accent rounded flex-shrink-0" />
                    <span className="text-sm text-popover-foreground leading-relaxed">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Component: Loading Spinner
function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-muted border-t-primary" />
    </div>
  )
}

// Component: Empty State
function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
        <FiSearch className="w-8 h-8 text-muted-foreground" />
      </div>
      <p className="text-muted-foreground text-center leading-relaxed">{message}</p>
    </div>
  )
}

// Component: Error Message
function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 text-destructive text-sm leading-relaxed">
      <p className="font-medium">Error</p>
      <p className="mt-1">{message}</p>
    </div>
  )
}

// Component: Sample Data Toggle
function SampleDataToggle({
  enabled,
  onToggle
}: {
  enabled: boolean
  onToggle: () => void
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm font-medium text-foreground">Sample Data</span>
      <button
        onClick={onToggle}
        className={`relative w-11 h-6 rounded-full transition-colors ${
          enabled ? 'bg-primary' : 'bg-muted'
        }`}
      >
        <div
          className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
            enabled ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  )
}

// Main Component
export default function Home() {
  const [summaries, setSummaries] = useState<Summary[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSummary, setSelectedSummary] = useState<Summary | null>(null)
  const [sampleDataEnabled, setSampleDataEnabled] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Sample data for toggle
  const sampleSummaries: Summary[] = [
    {
      pageTitle: 'Q1 2024 Product Roadmap',
      pageId: 'sample-1',
      mainTopics: ['Feature Planning', 'Resource Allocation', 'Timeline Management', 'Stakeholder Updates'],
      keyPoints: [
        'Launch mobile app v2.0 by March 15th with enhanced offline capabilities',
        'Integrate AI-powered search functionality into web platform',
        'Expand API documentation and developer resources',
        'Conduct user research sessions for dashboard redesign'
      ],
      actionItems: [
        'Schedule kickoff meeting with engineering team',
        'Finalize budget approval with finance department',
        'Create detailed project timeline in project management tool'
      ],
      timestamp: new Date().toISOString()
    },
    {
      pageTitle: 'Team Onboarding Guide',
      pageId: 'sample-2',
      mainTopics: ['HR Processes', 'Training Materials', 'Tool Access'],
      keyPoints: [
        'Complete onboarding checklist within first week',
        'Attend mandatory security training on Day 2',
        'Set up development environment using setup scripts',
        'Shadow senior team member for first sprint'
      ],
      actionItems: [
        'Request laptop and equipment from IT',
        'Complete benefits enrollment forms',
        'Join team Slack channels and distribution lists'
      ],
      timestamp: new Date(Date.now() - 86400000).toISOString()
    },
    {
      pageTitle: 'Marketing Campaign Analysis',
      pageId: 'sample-3',
      mainTopics: ['Campaign Performance', 'ROI Metrics', 'Customer Insights'],
      keyPoints: [
        'Email campaign achieved 24% open rate, exceeding industry average',
        'Social media engagement up 45% compared to previous quarter',
        'Conversion rate on landing pages reached 3.2%',
        'Customer acquisition cost decreased by 18%'
      ],
      actionItems: [
        'Replicate successful email templates for next campaign',
        'Allocate additional budget to top-performing channels',
        'Conduct A/B testing on call-to-action buttons'
      ],
      timestamp: new Date(Date.now() - 172800000).toISOString()
    },
    {
      pageTitle: 'Engineering Architecture Review',
      pageId: 'sample-4',
      mainTopics: ['System Design', 'Scalability', 'Performance Optimization'],
      keyPoints: [
        'Microservices migration will improve deployment flexibility',
        'Database sharding strategy defined for handling 10x growth',
        'Caching layer implementation reduced API response time by 60%',
        'Kubernetes adoption scheduled for Q2 rollout'
      ],
      actionItems: [
        'Document API versioning strategy',
        'Set up monitoring dashboards for new services',
        'Schedule training sessions on containerization'
      ],
      timestamp: new Date(Date.now() - 259200000).toISOString()
    },
    {
      pageTitle: 'Customer Feedback Summary',
      pageId: 'sample-5',
      mainTopics: ['User Experience', 'Feature Requests', 'Bug Reports'],
      keyPoints: [
        'Users requesting dark mode across all platforms',
        'Mobile app experiencing occasional sync delays',
        'Export functionality highly valued by enterprise customers',
        'Overall satisfaction score: 4.3/5.0'
      ],
      actionItems: [
        'Prioritize dark mode implementation in next sprint',
        'Investigate and fix sync performance issues',
        'Add CSV export option to dashboard views'
      ],
      timestamp: new Date(Date.now() - 345600000).toISOString()
    }
  ]

  // Handle sample data toggle
  const handleSampleToggle = () => {
    setSampleDataEnabled(!sampleDataEnabled)
    if (!sampleDataEnabled) {
      setSummaries(sampleSummaries)
      setError(null)
    } else {
      setSummaries([])
    }
  }

  // Sync all pages
  const handleSyncAll = async () => {
    setLoading(true)
    setError(null)
    setActiveAgentId(AGENT_ID)

    try {
      const result = await callAIAgent('Fetch and summarize all Notion pages', AGENT_ID)

      if (result?.success && result?.response) {
        const agentData = result?.response?.result as AgentResponse
        const fetchedSummaries = Array.isArray(agentData?.summaries) ? agentData.summaries : []

        if (fetchedSummaries.length === 0) {
          setError('No pages found in your Notion workspace')
        } else {
          setSummaries(fetchedSummaries)
          setSampleDataEnabled(false)
        }
      } else {
        setError('Failed to fetch summaries. Please try again.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }

  // Search pages
  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setError('Please enter a search query')
      return
    }

    setLoading(true)
    setError(null)
    setActiveAgentId(AGENT_ID)

    try {
      const result = await callAIAgent(
        `Search for and summarize pages matching: ${searchQuery}`,
        AGENT_ID
      )

      if (result?.success && result?.response) {
        const agentData = result?.response?.result as AgentResponse
        const fetchedSummaries = Array.isArray(agentData?.summaries) ? agentData.summaries : []

        if (fetchedSummaries.length === 0) {
          setError(`No pages found matching "${searchQuery}"`)
        } else {
          setSummaries(fetchedSummaries)
          setSampleDataEnabled(false)
        }
      } else {
        setError('Search failed. Please try again.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }

  return (
    <div style={THEME_VARS} className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Header */}
        <header className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="font-serif font-bold text-3xl text-foreground leading-relaxed">
                Notion Page Summarizer
              </h1>
              <div className="flex items-center gap-2 mt-2">
                <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                <span className="text-sm text-muted-foreground">Connected to Notion</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <SampleDataToggle enabled={sampleDataEnabled} onToggle={handleSampleToggle} />
              <button
                onClick={handleSyncAll}
                disabled={loading}
                className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span>Sync & Summarize All</span>
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Search pages..."
                className="w-full pl-11 pr-4 py-2.5 bg-card border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring leading-relaxed"
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={loading}
              className="px-6 py-2.5 bg-secondary text-secondary-foreground rounded-lg font-medium hover:opacity-90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Search
            </button>
          </div>
        </header>

        {/* Error Message */}
        {error && (
          <ErrorMessage message={error} />
        )}

        {/* Main Content */}
        <main>
          {loading ? (
            <LoadingSpinner />
          ) : summaries.length === 0 ? (
            <div className="bg-card border border-border rounded-lg p-8">
              <EmptyState
                message={
                  sampleDataEnabled
                    ? 'Turn off Sample Data to fetch real Notion pages'
                    : 'Click "Sync & Summarize All" to fetch your Notion pages, or use the search bar to find specific pages'
                }
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {summaries.map((summary) => (
                <SummaryCard
                  key={summary?.pageId ?? Math.random()}
                  summary={summary}
                  onViewDetails={() => setSelectedSummary(summary)}
                />
              ))}
            </div>
          )}
        </main>

        {/* Agent Status */}
        <footer className="mt-12 pt-6 border-t border-border">
          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="text-sm font-semibold text-card-foreground mb-3">Powered By</h3>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${activeAgentId === AGENT_ID ? 'bg-primary animate-pulse' : 'bg-muted'}`} />
                <div>
                  <p className="text-sm font-medium text-card-foreground">{AGENT_NAME}</p>
                  <p className="text-xs text-muted-foreground">Notion integration and summarization</p>
                </div>
              </div>
              {activeAgentId === AGENT_ID && (
                <span className="text-xs text-primary font-medium">Active</span>
              )}
            </div>
          </div>
        </footer>
      </div>

      {/* Detail Modal */}
      {selectedSummary && (
        <DetailModal
          summary={selectedSummary}
          onClose={() => setSelectedSummary(null)}
        />
      )}
    </div>
  )
}
