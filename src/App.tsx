import { CodingSection } from './components/CodingSection';
import { DatabaseSection } from './components/DatabaseSection';
import { DomainSection } from './components/DomainSection';
import { Footer } from './components/Footer';
import { HeroOverview } from './components/HeroOverview';
import { Navbar } from './components/Navbar';
import { UmlSection } from './components/UmlSection';
import { WorkflowSimulator } from './components/WorkflowSimulator';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="flex-1">
        <HeroOverview />
        <DomainSection />
        <DatabaseSection />
        <UmlSection />
        <CodingSection />
        <WorkflowSimulator />
      </main>
      <Footer />
    </div>
  );
}
