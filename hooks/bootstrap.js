// Bootstrap: wire up every feature module in dependency order.
import '../utils/dom.js';
import '../services/store.js';
import '../services/propertyService.js';
import '../services/testimonialService.js';
import '../components/layout/Preloader.js';
import '../components/layout/Header.js';
import '../components/navigation/MobileMenu.js';
import '../utils/scroll.js';
import '../components/common/Reveal.js';
import '../utils/magnetic.js';
import '../components/property/PropertyCard.js';
import '../components/property/PropertyGrid.js';
import '../components/property/Favorites.js';
import '../components/property/PropertyModal.js';
import '../components/property/SearchPanel.js';
import '../components/ui/Stat.js';
import '../components/ui/TestimonialSlider.js';
import '../components/forms/ContactForm.js';
import '../components/forms/NewsletterForm.js';

import { renderProperties } from '../components/property/PropertyGrid.js';

// Initial render of the property grid (empty filter set)
renderProperties();
