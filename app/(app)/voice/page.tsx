import { Icon } from "@/components/app/Icon";

export default function VoicePage() {
  return (
    <>
      {/* Main Content Canvas */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 sm:p-12 md:p-12 max-w-[1440px] mx-auto w-full pb-32">
        {/* Header Section */}
        <div className="w-full max-w-5xl mb-12 text-center md:text-left">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            Teaching Brandwave your voice.
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl">
            We&apos;ll analyze your existing content to build a precise,
            AI-driven model of your brand&apos;s unique tone, style, and
            structure.
          </p>
        </div>

        {/* Bento Grid Layout */}
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Input Area */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* URL Input Card */}
            <div className="bg-surface-card rounded-xl border border-border-subtle p-6 transition-all duration-300 hover:border-outline-variant group">
              <div className="flex items-center gap-3 mb-4">
                <Icon name="link" className="text-brand-tiktok" />
                <h2 className="text-lg font-semibold">Connect URLs</h2>
              </div>
              <p className="text-sm text-text-secondary mb-4">
                Paste links to your best blog posts, landing pages, or
                newsletters.
              </p>
              <div className="relative">
                <input
                  readOnly
                  type="text"
                  placeholder="https://yourwebsite.com/best-post"
                  className="w-full bg-background border border-border-subtle rounded-lg px-4 py-3 text-base text-text-primary focus:outline-none focus:border-brand-tiktok focus:ring-1 focus:ring-brand-tiktok transition-all placeholder-text-tertiary"
                  style={{ boxShadow: "0 0 10px rgba(6, 182, 212, 0.2)" }}
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-surface-container-high text-text-primary font-mono text-xs uppercase tracking-wider px-3 py-1.5 rounded-md hover:bg-surface-bright transition-colors"
                >
                  Add
                </button>
              </div>
              {/* Added Links Pills */}
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 bg-surface-container border border-border-subtle rounded-full px-3 py-1 font-mono text-xs uppercase tracking-wider text-text-secondary">
                  brandwave.ai/about
                  <button
                    type="button"
                    className="hover:text-error transition-colors"
                  >
                    <Icon name="close" className="text-[14px]" />
                  </button>
                </span>
              </div>
            </div>

            {/* Upload Area Card */}
            <div className="bg-surface-card rounded-xl border border-border-subtle p-6 transition-all duration-300 hover:border-outline-variant relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
              <div className="flex items-center gap-3 mb-4 relative z-10">
                <Icon name="upload_file" className="text-primary" />
                <h2 className="text-lg font-semibold">Upload Documents</h2>
              </div>
              <p className="text-sm text-text-secondary mb-6 relative z-10">
                Drag and drop PDFs, Word docs, or text files containing your
                brand guidelines or social copy.
              </p>
              <div className="border-2 border-dashed border-border-subtle rounded-lg p-8 flex flex-col items-center justify-center text-center hover:border-primary/50 transition-colors cursor-pointer bg-background/50 relative z-10 group">
                <Icon
                  name="cloud_upload"
                  className="text-4xl text-text-tertiary mb-3 group-hover:text-primary transition-colors"
                />
                <p className="text-base text-text-primary mb-1">
                  Click to upload or drag and drop
                </p>
                <p className="font-mono text-xs uppercase tracking-wider text-text-tertiary">
                  TXT, PDF, DOCX (Max 10MB)
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Analysis Result */}
          <div className="lg:col-span-5 bg-surface-card rounded-xl border border-border-subtle p-6 h-full flex flex-col">
            <div className="flex items-center gap-3 mb-6">
              <Icon
                name="model_training"
                className="text-tertiary animate-pulse"
              />
              <h2 className="text-lg font-semibold">Analysis Engine</h2>
            </div>
            <p className="text-sm text-text-secondary mb-6 border-b border-border-subtle pb-4">
              What we&apos;ve learned so far...
            </p>

            {/* Insights List */}
            <div className="flex-grow flex flex-col gap-4">
              {/* Insight 1 */}
              <div className="flex items-start gap-3 bg-surface-container-low rounded-lg p-4 border border-border-subtle">
                <div className="bg-primary/20 p-1.5 rounded-md mt-0.5">
                  <Icon
                    name="person"
                    className="text-[16px] text-primary"
                  />
                </div>
                <div>
                  <p className="text-base text-text-primary">
                    You write in first-person plural.
                  </p>
                  <p className="font-mono text-[10px] text-text-tertiary mt-1 uppercase tracking-wider">
                    Perspective
                  </p>
                </div>
              </div>

              {/* Insight 2 */}
              <div className="flex items-start gap-3 bg-surface-container-low rounded-lg p-4 border border-border-subtle">
                <div className="bg-brand-tiktok/20 p-1.5 rounded-md mt-0.5">
                  <Icon
                    name="balance"
                    className="text-[16px] text-brand-tiktok"
                  />
                </div>
                <div>
                  <p className="text-base text-text-primary">
                    You avoid superlatives.
                  </p>
                  <p className="font-mono text-[10px] text-text-tertiary mt-1 uppercase tracking-wider">
                    Tone
                  </p>
                </div>
              </div>

              {/* Insight 3 */}
              <div className="flex items-start gap-3 bg-surface-container-low rounded-lg p-4 border border-border-subtle">
                <div className="bg-tertiary/20 p-1.5 rounded-md mt-0.5">
                  <Icon
                    name="short_text"
                    className="text-[16px] text-tertiary"
                  />
                </div>
                <div>
                  <p className="text-base text-text-primary">
                    Your average sentence is 14 words.
                  </p>
                  <p className="font-mono text-[10px] text-text-tertiary mt-1 uppercase tracking-wider">
                    Structure
                  </p>
                </div>
              </div>
            </div>

            {/* Active Processing Indicator */}
            <div className="mt-8 pt-6 border-t border-border-subtle flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-brand-tiktok animate-ping" />
                <span className="font-mono text-xs uppercase tracking-wider text-text-secondary">
                  Analyzing input...
                </span>
              </div>
              <span className="font-mono text-xs uppercase tracking-wider text-primary">
                35% Match Confidence
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Progress & Action Bar */}
      <div className="fixed bottom-0 left-0 w-full bg-surface-card/90 backdrop-blur-xl border-t border-border-subtle z-40">
        {/* Progress Bar Line */}
        <div className="h-1 w-full bg-surface-container">
          <div className="h-full w-[35%] rounded-r-full bg-gradient-to-r from-primary via-brand-tiktok to-primary" />
        </div>
        <div className="max-w-[1440px] mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex flex-col">
            <span className="font-mono text-xs uppercase tracking-wider text-text-secondary mb-1">
              Step 2 of 4
            </span>
            <span className="text-sm text-text-primary font-medium">
              Voice Extraction
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              className="px-6 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-surface-container transition-colors"
            >
              Skip for now
            </button>
            <button
              type="button"
              className="px-6 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-primary to-brand-tiktok text-surface-container-lowest hover:opacity-90 transition-opacity flex items-center gap-2 shadow-[0_0_15px_rgba(0,242,234,0.3)]"
            >
              Continue to Fine-Tuning
              <Icon name="arrow_forward" className="text-[18px]" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
