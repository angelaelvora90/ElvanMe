import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Une erreur inattendue est survenue.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF7F0] text-[#16120E] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#16120E]/15 rounded-2xl p-8 space-y-4">
            <p className="text-xs uppercase tracking-widest text-[#C68B2C] font-semibold">
              Atelier NTACE
            </p>
            <h2 className="font-display text-3xl font-semibold">
              Interruption temporaire de l’interface
            </h2>
            <p className="text-sm text-[#16120E]/70 leading-relaxed">
              Une erreur technique s’est produite lors de la synchronisation.
              Vous pouvez recharger la page ou contacter notre atelier sur
              WhatsApp au +237 653 660 293.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-lg bg-[#16120E] text-[#FAF7F0] text-sm font-medium hover:bg-[#2C241C] transition-colors cursor-pointer"
            >
              Actualiser la page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
