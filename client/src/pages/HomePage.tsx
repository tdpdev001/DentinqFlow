import { About } from '../sections/About/About';
import { Hero } from '../sections/Hero/Hero';
import { Treatments } from '../sections/Treatments/Treatments';
import { Technology } from '../sections/Technology/Technology';

export function HomePage() {
  return (
    <main>
      <Hero />
      <About />
      <Treatments />
      <Technology />
    </main>
  );
}
