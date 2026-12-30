// BEGIN COMMERCE ANALYTICS
// Use the existing GA4 installation. Never let optional measurement interrupt checkout.
window.cathareiAnalytics = (() => {
  const events = new Set(['view_item', 'add_to_cart', 'remove_from_cart', 'begin_checkout', 'order_submitted']);
  function track(event, products) {
    try {
      if (!events.has(event) || !['catharei.com', 'www.catharei.com'].includes(window.location.hostname) ||
          typeof window.gtag !== 'function' || window['ga-disable-G-RYKLR11ZQT']) return;
      const items = (Array.isArray(products) ? products : []).slice(0, 200).map(product => {
        if (!product || product.id == null || !String(product.id).trim()) return null;
        const quantity = Number(product.qty ?? 1);
        const price = Number(product.price);
        let unselectedVariant = false;
        if (event === 'view_item') {
          try { unselectedVariant = Boolean(typeof product.variants === 'string' ? JSON.parse(product.variants) : product.variants); } catch (_) { /* Base-price fallback matches the menu. */ }
        }
        if (!Number.isInteger(quantity) || quantity < 1 || (!unselectedVariant && (product.price == null || product.price === '' || !Number.isFinite(price) || price < 0))) return null;
        const variant = String(product.id).match(/^(\d+)_(.+)$/);
        return {
          item_id: variant ? variant[1] : String(product.id),
          item_name: String(product.name || '').slice(0, 100),
          ...(variant ? { item_variant: variant[2] } : {}),
          ...(!unselectedVariant ? { price } : {}), quantity
        };
      }).filter(Boolean);
      if (!items.length) return;
      window.gtag('event', event, {
        send_to: 'G-RYKLR11ZQT', currency: 'QAR',
        ...(items.every(item => item.price !== undefined) ? { value: Math.round(items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100 } : {}),
        items
      });
    } catch (_) { /* Analytics blockers or tag errors must not affect the order. */ }
  }
  return { track };
})();
document.addEventListener('DOMContentLoaded', () => {
  const product = document.getElementById('product-page-add');
  if (product) window.cathareiAnalytics.track('view_item', [product.dataset]);
}, { once: true });
// END COMMERCE ANALYTICS

// BEGIN CONTACT ANALYTICS
// Fixed business destinations only: never send link text, URLs or customer data.
(() => {
  if (window.cathareiContactTrackingInstalled) return;
  window.cathareiContactTrackingInstalled = true;
  const services = new Map([['/catering.html', 'catering'], ['/corporate-gifting.html', 'corporate_gifting']]);
  const destinations = new Map([
    ['tel:+97450942255', ['click_to_call', 'branch_id', 'salwa-road']],
    ['tel:+97440075555', ['click_to_call', 'branch_id', 'al-wakrah']],
    ['tel:+97455392255', ['click_to_call', 'branch_id', 'al-kharaitiyat']],
    ['https://maps.app.goo.gl/JrVdhNaCqzmBcGeZ8', ['get_directions', 'branch_id', 'salwa-road']],
    ['https://maps.app.goo.gl/ahWNVCNotAK1U8L78', ['get_directions', 'branch_id', 'al-wakrah']],
    ['https://maps.app.goo.gl/Ecc9mMtrrMRQBNmL8', ['get_directions', 'branch_id', 'al-kharaitiyat']],
    ['https://www.talabat.com/qatar/catharei-bakery-and-sweets', ['delivery_partner_click', 'partner', 'talabat']],
    ['https://snoonu.com/restaurants/catharei-bakery-and-sweets', ['delivery_partner_click', 'partner', 'snoonu']],
    ['https://www.gorafeeq.com/en/home/restaurants/catharei-bakery-1170', ['delivery_partner_click', 'partner', 'rafeeq']]
  ]);
  document.addEventListener('click', event => {
    try {
      if (event.defaultPrevented || !['catharei.com', 'www.catharei.com'].includes(window.location.hostname) ||
          typeof window.gtag !== 'function' || window['ga-disable-G-RYKLR11ZQT']) return;
      const anchor = event.target?.closest?.('a[href]');
      const href = anchor?.getAttribute('href');
      const service = services.get(window.location.pathname);
      const email = href === 'mailto:info@catharei.com';
      const inquiry = service && anchor?.closest('main') && (email || href === 'tel:+97450942255');
      if (inquiry && email) {
        window.gtag('event', 'inquiry_email_click', { send_to: 'G-RYKLR11ZQT', service });
        return;
      }
      const destination = destinations.get(href);
      if (!destination) return;
      const [name, key, value] = destination;
      window.gtag('event', name, { send_to: 'G-RYKLR11ZQT', [key]: value, ...(inquiry ? { service } : {}) });
    } catch (_) { /* Optional measurement must never interrupt navigation. */ }
  });
})();
// END CONTACT ANALYTICS

// Data structure for translations
const translations = {
  en: {
    "nav.savories": "Savories",
    "nav.menu": "Menu",
    "nav.sweets": "SWEETS",
    "nav.arabicSweets": "Arabic Sweets",
    "nav.orientalSweets": "Oriental Sweets",
    "nav.special": "Special",
    "nav.cakes": "CAKES",
    "nav.specialCakes": "Special Cakes",
    "nav.customizedCakes": "Customized Cakes",
    "nav.cakesPlain": "CAKES",
    "nav.language": "English",
    "section.title": "Featured Sweets and Savories",
    "section.subtitle": "Handcrafted selection",
    "modal.login": "Login to your account",
    "modal.signIn": "Sign In",
    "modal.email": "Email Address",
    "modal.pass": "Password",
    "toast.added": "Item added to cart",
    "btn.addCart": "Add to Cart",
    "btn.explore": "Explore Now",
    "btn.discover": "Discover Deals",
    "btn.orderCustom": "Order Your Cake",
    "showcase.title": "Handcrafted Highlights",
    "showcase.subtitle": "Experience our signature trending & newly arrived artisanal creations",
    "hero.title": "CATHAREi",
    "hero.subtitle": "The Art of Traditional Arabic Sweets.",
    "hero.discover": "Indulge in the Artisanal Collection",
    "home.aboutTitle": "Doha's Finest Cake Shop & Bakery",
    "home.aboutText": "Discover Arabic sweets and cakes at CATHAREi in Qatar. Browse baklava, maamoul and desserts for family gatherings and gifts, or visit our branches in Doha, Al Wakrah and Al Kharaitiyat.",
    "home.promoTitle": "CATHAREi Bakery & Sweets",
    "home.promoText": "Share traditional sweets with family and friends. Explore our Arabic sweets, oriental desserts and savouries, and ask your nearest CATHAREi branch about the current selection.",
    "home.exploreTitle": "Made for every kind of craving.",
    "home.exploreText": "From crisp savouries to intricate Arabic sweets and cakes designed around your celebration.",
    "home.customTitle": "A cake that belongs only to your celebration.",
    "home.customText": "Choose a cake from the current menu, or contact a branch with your occasion, guest count and preferred date to discuss a custom order.",
    "home.heroEyebrow": "Doha · Al Wakrah · Al Kharaitiyat",
    "home.heroLineOne": "Arabic Sweets &",
    "home.heroLineTwo": "Cakes in Qatar",
    "home.heroLead": "CATHAREi Bakery & Sweets brings together Arabic sweets, cakes and savouries in Qatar for family gatherings, gifts and celebrations.",
    "home.exploreMenu": "Explore the menu",
    "home.visitBoutique": "Visit a boutique",
    "home.heroNote": "Made daily. Shared generously.",
    "home.trustLabel": "A Qatar tradition, made contemporary",
    "home.branches": "Boutiques across Qatar",
    "home.luqaimat": "Menu languages",
    "home.occasions": "Reasons to celebrate",
    "home.introEyebrow": "The CATHAREi way",
    "home.introLineOne": "Rooted in tradition.",
    "home.introLineTwo": "Finished with imagination.",
    "home.ourStory": "Our story",
    "home.craftEyebrow": "The art of hospitality",
    "home.craftTitle": "A beautiful table begins with a generous gesture.",
    "home.craftText": "Our collections bring together delicate layers, roasted nuts and balanced sweetness—presented with the precision every gathering deserves.",
    "home.craftPointOne": "Explore the current menu",
    "home.craftPointTwo": "Curated for gifting",
    "home.craftPointThree": "Made for every occasion",
    "home.collectionEyebrow": "The collection",
    "home.viewAll": "View full menu",
    "home.customEyebrow": "Made around your moment",
    "home.customCaption": "Designed in Qatar · Finished by hand",
    "home.faqLead": "Everything you need to plan a sweeter occasion.",
    "home.locationsEyebrow": "Find your nearest boutique",
    "cat.savories": "Savouries",
    "cat.arabic": "Arabic Sweets",
    "cat.oriental": "Oriental Sweets",
    "cat.specialDes": "Special Desserts",
    "cat.specialCake": "Special Cakes",
    "cat.customCake": "Customised Cakes",
    "product.1": "Golden Baklava",
    "product.2": "Pistachio Baklava",
    "product.3": "Rosewater Delight",
    "product.4": "Royal Honey Cake",
    "product.5": "Cardamom Maamoul",
    "product.6": "Dates & Walnuts",
    "product.7": "Saffron Pudding",
    "product.8": "Premium Basbousa",
    "product.9": "Cheese Fatayer",
    "product.10": "Spinach Triangle",
    "product.11": "Meat Samosa",
    "product.12": "Zaatar Mini Pizza",
    "faq.title": "Frequently Asked Questions",
    "faq.q1": "Can I arrange delivery in Doha?",
    "faq.a1": "Contact your nearest branch or check a delivery partner for coverage, fees and timing at your address.",
    "faq.q2": "Can I order cakes online?",
    "faq.a2": "Browse available cakes and prices, choose the required size where offered, and add your selection to the cart.",
    "faq.q3": "Do you make custom cakes?",
    "faq.a3": "Contact a branch with your preferred design, date and guest count. Confirm the available options and preparation time before ordering.",
    "footer.rights": "Copyright © 2026 CATHAREi. All rights reserved.",
    "footer.about": "The finest selection of traditional Arabic sweets, oriental pastries, and modern custom cakes in Doha.",
    "footer.links": "Links",
    "footer.help": "Help",
    "footer.follow": "Follow Us",
    "nav.home": "Home",
    "nav.contact": "Contact Us",
    "nav.faq": "FAQs",
    "nav.privacy": "Privacy Policy",
    "nav.terms": "Terms of Service",
    "nav.offers": "Offers",
    "nav.other": "Other",
    "nav.about": "About Us",
    "nav.catering": "Catering & Occasions",
    "nav.blog": "Blog",
    "checkout.title": "Checkout",
    "checkout.billing": "Billing Details",
    "checkout.fullName": "Full Name",
    "checkout.phone": "Phone Number",
    "checkout.email": "Email Address",
    "checkout.address": "Delivery Address",
    "checkout.payment": "Payment Method",
    "checkout.cod": "Cash on Delivery",
    "checkout.card": "Card on Delivery",
    "checkout.summary": "Order Summary",
    "checkout.subtotal": "Subtotal",
    "checkout.total": "Total",
    "checkout.placeOrder": "Place Order Now",
    "checkout.deliveryTime": "Order will be only delivered in 1-2 Hrs",
    "v.title": "Verify Phone Number",
    "v.desc": "Please confirm that the phone number below is correct before we place your order.",
    "v.warning_en": "Your order will only be delivered after confirmation via a call to the customer.",
    "v.warning_ar": "لن يتم تسليم طلبك إلا بعد تأكيده من خلال مكالمة هاتفية مع العميل.",
    "v.confirm": "Confirm & Place Order",
    "v.cancel": "Cancel",
    "cart.title": "Your Cart",
    "cart.empty": "Your cart is empty",
    "cart.view": "View Cart",
    "cart.checkout": "Proceed to checkout",
    "menu.discover": "Discover our full collection of premium treats, from traditional Arabic sweets to modern designer cakes. Handcrafted daily in Doha.",
    "menu.selectSize": "Select Size",
    "partner.title": "Our Delivery Partners",
    "cake.scrollTitle": "The Finest Custom Cake",
    "cake.scrollText": "A custom cake for your celebration. Contact CATHAREi to discuss your preferred design, flavours and serving size.",
    "cart.product": "Product",
    "cart.qty": "Quantity",
    "cart.subtotal": "Subtotal",
    "cart.coupon": "Coupon code",
    "cart.apply": "Apply coupon",
    "cart.update": "Update cart",
    "cat.savoriesDesc": "Discover our handcrafted savory delights baked to perfection.",
    "cat.orientalSweetsDesc": "Delicate pastries inspired by the rich traditions of the Orient.",
    "cat.specialDesc": "Unique and exclusive desserts crafted for special moments.",
    "cat.specialCakesDesc": "Artisan cakes designed to make every celebration unforgettable.",
    "cat.customizedCakesDesc": "Bespoke cake designs tailored to your unique vision.",
    "status.pending": "Pending",
    "status.accepted": "Accepted",
    "status.rejected": "Rejected",
    "status.delivered": "Delivered",
    "status.sorryTitle": "Order Update",
    "status.sorryBody": "Thank you for choosing CATHAREi. We are truly sorry, but we are unable to accept your order at this time. Please contact us for more information.",
    "footer.stores": "Our Stores",
    "stores.aziziya": "Catharei Bakery - Doha (Salwa Road)",
    "stores.aziziyaAddress": "Building 384, Street 340 (Salwa Road), Al Waab / Al Aziziya, Doha, Qatar",
    "stores.wakrah": "Catharei Bakery - Al Wakrah",
    "stores.wakrahAddress": "720, Al Wakrah, Qatar",
    "stores.kharaitiyat": "Catharei Bakery - Al Kharaitiyat",
    "stores.kharaitiyatAddress": "Al Kharaitiyat, Qatar",
    "brand.name": "CATHAREi",
    "brand.sub": "كاثاري",
  },
  ar: {
    "nav.savories": "موالح",
    "nav.menu": "القائمة",
    "nav.sweets": "حلويات",
    "nav.arabicSweets": "حلويات عربية",
    "nav.orientalSweets": "حلويات شرقية",
    "nav.special": "خاص",
    "nav.cakes": "كيك",
    "nav.specialCakes": "كيك خاص",
    "nav.customizedCakes": "كيك مخصص",
    "nav.cakesPlain": "كيك",
    "nav.language": "العربية",
    "section.title": "حلوياتنا وموالحنا المميزة",
    "section.subtitle": "تشكيلة مصنوعة يدوياً",
    "modal.login": "تسجيل الدخول",
    "modal.signIn": "دخول",
    "modal.email": "البريد الإلكتروني",
    "modal.pass": "كلمة المرور",
    "toast.added": "تمت الإضافة للسلة",
    "btn.addCart": "أضف للسلة",
    "btn.explore": "تصفح الآن",
    "btn.discover": "اكتشف العروض",
    "btn.orderCustom": "اطلب كيكتك",
    "showcase.title": "إبداعاتنا المتميزة",
    "showcase.subtitle": "استكشف أحدث ابتكاراتنا والأصناف الأكثر طلباً طازجة يومياً",
    "hero.title": "كاثاري",
    "hero.subtitle": "نصنع لحظات من الدلال الخالص.",
    "hero.discover": "اكتشف المجموعة الحرفية",
    "home.aboutTitle": "أفضل متجر كيك ومخبز في الدوحة",
    "home.aboutText": "نقدم لكم أرقى تشكيلة من الحلويات العربية التقليدية والمعجنات الشرقية والكعك المخصص الحديث. مصنوعة بحب وأنقى المكونات.",
    "home.promoTitle": "حلويات ومعجنات كاثاري",
    "home.promoText": "سواء للاحتفال بالنجاح بفخر، دع مخبز الكعك الطازج في متجر الحلويات الخاص بنا في الدوحة يجلب إبداعاتنا المذهلة إليك مباشرة.",
    "home.exploreTitle": "لكل رغبة مذاقها.",
    "home.exploreText": "من الموالح المقرمشة إلى الحلويات العربية المتقنة والكيك المصمم لاحتفالك.",
    "home.customTitle": "كيكة تنتمي إلى احتفالك وحده.",
    "home.customText": "اختر كيكاً من القائمة الحالية، أو تواصل مع الفرع وحدد المناسبة وعدد الضيوف والموعد المطلوب لمناقشة طلب مخصص.",
    "home.heroEyebrow": "الدوحة · الوكرة · الخريطيات",
    "home.heroLineOne": "حلويات عربية وكيك",
    "home.heroLineTwo": "في قطر",
    "home.heroLead": "كاثاري للمخبوزات والحلويات يقدم الحلويات العربية والكيك والموالح في قطر للجمعات العائلية والهدايا والمناسبات.",
    "home.exploreMenu": "استكشف القائمة",
    "home.visitBoutique": "زر أحد فروعنا",
    "home.heroNote": "نصنعها يومياً ونقدمها بسخاء.",
    "home.trustLabel": "تقاليد قطرية بروح معاصرة",
    "home.branches": "فروع في أنحاء قطر",
    "home.luqaimat": "لغتان للقائمة",
    "home.occasions": "أسباب لا تنتهي للاحتفال",
    "home.introEyebrow": "أسلوب كاثاري",
    "home.introLineOne": "جذور أصيلة.",
    "home.introLineTwo": "ولمسة من الخيال.",
    "home.ourStory": "قصتنا",
    "home.craftEyebrow": "فن الضيافة",
    "home.craftTitle": "كل مائدة جميلة تبدأ بلفتة كريمة.",
    "home.craftText": "تجمع تشكيلاتنا بين الطبقات الرقيقة والمكسرات المحمصة والحلاوة المتوازنة، بتقديم يليق بكل لقاء.",
    "home.craftPointOne": "تصفح القائمة الحالية",
    "home.craftPointTwo": "مختارة بعناية للهدايا",
    "home.craftPointThree": "مصنوعة لكل مناسبة",
    "home.collectionEyebrow": "التشكيلة",
    "home.viewAll": "عرض القائمة كاملة",
    "home.customEyebrow": "مصممة للحظتك",
    "home.customCaption": "صُممت في قطر · أُنجزت يدوياً",
    "home.faqLead": "كل ما تحتاجه لتخطط لمناسبة أكثر حلاوة.",
    "home.locationsEyebrow": "اعثر على أقرب فرع",
    "cat.savories": "موالح",
    "cat.arabic": "حلويات عربية",
    "cat.oriental": "حلويات شرقية",
    "cat.specialDes": "حلويات خاصة",
    "cat.specialCake": "كيك خاص",
    "cat.customCake": "كيك مخصص",
    "product.1": "بقلاوة ذهبية",
    "product.2": "بقلاوة فستق",
    "product.3": "حلاوة ماء الورد",
    "product.4": "كيكة العسل الملكية",
    "product.5": "معمول هيل",
    "product.6": "تمر وجوز",
    "product.7": "مهلبية زعفران",
    "product.8": "بسبوسة فاخرة",
    "product.9": "فطائر جبن",
    "product.10": "مثلثات سبانخ",
    "product.11": "سمبوسة لحم",
    "product.12": "ميني بيتزا زعتر",
    "faq.title": "الأسئلة الشائعة",
    "faq.q1": "هل يمكنني طلب التوصيل في الدوحة؟",
    "faq.a1": "تواصل مع أقرب فرع أو تحقق من تطبيق التوصيل لتأكيد التغطية والرسوم والوقت لعنوانك.",
    "faq.q2": "هل يمكنني طلب الكعك عبر الإنترنت؟",
    "faq.a2": "تصفح الكيك والأسعار المتاحة، واختر الحجم إن توفر، ثم أضف اختيارك إلى السلة.",
    "faq.q3": "هل تصنعون كعكات مخصصة؟",
    "faq.a3": "تواصل مع الفرع بالتصميم المطلوب والموعد وعدد الضيوف، وأكد الخيارات المتاحة ووقت التحضير قبل الطلب.",
    "footer.rights": "حقوق النشر © 2026 CATHAREi. جميع الحقوق محفوظة.",
    "footer.about": "أرقى تشكيلة من الحلويات العربية التقليدية والمعجنات الشرقية والكعك المخصص الحديث في الدوحة.",
    "footer.links": "روابط",
    "footer.help": "مساعدة",
    "footer.follow": "تابعنا",
    "nav.home": "الرئيسية",
    "nav.cart": "السلة",
    "nav.account": "الحساب",
    // Branch pages keep English labels in the HTML source.
    "branch.kharaitiyatVisit": "زوروا فرع الخريطيات",
    "branch.wakrahVisit": "زوروا فرع الوكرة",
    "branch.aziziyaVisit": "زوروا فرع طريق سلوى",
    "branch.visit": "تصفّحوا قائمة الكيك والحلويات والموالح قبل الزيارة، واتصلوا بالفرع للتأكد من توفر الأصناف والكميات المطلوبة وموعد الاستلام.",
    "branch.kharaitiyatAddress": "الخريطيات",
    "branch.wakrahAddress": "720، الوكرة",
    "branch.aziziyaAddress": "مبنى 384، شارع 340، طريق سلوى، الوعب / العزيزية، الدوحة",
    "branch.address": "العنوان",
    "branch.plusCode": "رمز الموقع",
    "branch.hours": "ساعات العمل",
    "branch.confirm": "يرجى الاتصال بالفرع للتأكد من مواعيد العمل اليوم.",
    "branch.phone": "الهاتف",
    "branch.directions": "الاتجاهات",
    "branch.order": "اطلب عبر الموقع",
    "cat.cakesCrumb": "كيك في الدوحة، قطر",
    "cat.arabicSweetsCrumb": "حلويات عربية في الدوحة، قطر",
    "nav.contact": "اتصل بنا",
    "nav.faq": "الأسئلة الشائعة",
    "nav.privacy": "سياسة الخصوصية",
    "nav.terms": "شروط الخدمة",
    "nav.offers": "العروض",
    "nav.other": "المزيد",
    "nav.about": "من نحن",
    "nav.catering": "التجهيزات والفعاليات",
    "nav.blog": "المدونة",
    "checkout.title": "إتمام الطلب",
    "checkout.billing": "تفاصيل الفاتورة",
    "checkout.fullName": "الاسم الكامل",
    "checkout.phone": "رقم الهاتف",
    "checkout.email": "البريد الإلكتروني",
    "checkout.address": "عنوان التوصيل",
    "checkout.payment": "طريقة الدفع",
    "checkout.cod": "نقداً عند الاستلام",
    "checkout.card": "بطاقة (عند الاستلام)",
    "checkout.summary": "ملخص الطلب",
    "checkout.subtotal": "المجموع الفرعي",
    "checkout.total": "الإجمالي",
    "checkout.placeOrder": "اطلب الآن",
    "checkout.deliveryTime": "سيتم تسليم الطلب خلال ساعة إلى ساعتين",
    "v.title": "تأكيد رقم الهاتف",
    "v.desc": "يرجى التأكد من أن رقم الهاتف أدناه صحيح قبل إتمام الطلب.",
    "v.warning_en": "Your order will only be delivered after confirmation via a call to the customer.",
    "v.warning_ar": "لن يتم تسليم طلبك إلا بعد تأكيده من خلال مكالمة هاتفية مع العميل.",
    "v.confirm": "تأكيد وإتمام الطلب",
    "v.cancel": "إلغاء",
    "cart.title": "سلتك",
    "cart.empty": "سلتك فارغة",
    "cart.view": "عرض السلة",
    "cart.checkout": "إتمام الطلب",
    "menu.discover": "اكتشف مجموعتنا الكاملة من الحلويات الفاخرة، من الحلويات العربية التقليدية إلى كعكات التصميم الحديثة. تصنع يدوياً يومياً في الدوحة.",
    "menu.selectSize": "اختر الحجم",
    "partner.title": "شركاء التوصيل لدينا",
    "cake.scrollTitle": "أرقى كيكة مخصصة",
    "cake.scrollText": "صُنعت بإتقان لتكون الأفضل في الدوحة. طبقات رقيقة من النكهات الغنية تعدكم باحتفال لا يُنسى.",
    "cart.product": "المنتج",
    "cart.qty": "الكمية",
    "cart.subtotal": "المجموع الفرعي",
    "cart.coupon": "كود الخصم",
    "cart.apply": "تطبيق الكود",
    "cart.update": "تحديث السلة",
    "cat.savoriesDesc": "اكتشف موالحنا الحرفية المخبوزة بإتقان.",
    "cat.orientalSweetsDesc": "معجنات رقيقة مستوحاة من التقاليد الغنية للشرق.",
    "cat.specialDesc": "حلويات فريدة وحصرية مصممة للحظات الخاصة.",
    "cat.specialCakesDesc": "كعكات حرفية مصممة لتجعل كل احتفال لا يُنسى.",
    "cat.customizedCakesDesc": "تصاميم كيك مخصصة وفقاً لرؤيتك الفريدة.",
    "status.pending": "قيد الانتظار",
    "status.accepted": "تم القبول",
    "status.rejected": "تم الرفض",
    "status.delivered": "تم التوصيل",
    "status.sorryTitle": "تحديث الطلب",
    "status.sorryBody": "شكراً لاختياركم كاثاري. نعتذر جداً، ولكن لا يمكننا قبول طلبكم في الوقت الحالي. يرجى التواصل معنا للحصول على مزيد من المعلومات.",
    "footer.stores": "فروعنا",
    "stores.aziziya": "مخبز كاثاري - الدوحة (طريق سلوى)",
    "stores.aziziyaAddress": "مبنى 384، شارع 340 (طريق سلوى)، الوعب / العزيزية، الدوحة، قطر",
    "stores.wakrah": "مخبز كاثاري - الوكرة",
    "stores.wakrahAddress": "720، الوكرة، قطر",
    "stores.kharaitiyat": "مخبز كاثاري - الخريطيات",
    "stores.kharaitiyatAddress": "الخريطيات، قطر",
    "brand.name": "كاثاري",
    "brand.sub": "",
  }
};

const urlParams = new URLSearchParams(window.location.search);
const langParam = urlParams.get('lang');
// Menu URLs represent real server-rendered translations. A saved preference
// must not change the language of their canonical content after hydration.
const isLocalizedMenu = window.location.pathname === '/menu.html';
if (langParam === 'en' || langParam === 'ar') {
  localStorage.setItem('catharei-lang', langParam);
}
let currentLang = isLocalizedMenu ? (langParam === 'ar' ? 'ar' : 'en') :
  (localStorage.getItem('catharei-lang') === 'ar' ? 'ar' : 'en');
let cartItems = JSON.parse(localStorage.getItem('catharei-cart-data') || '[]');
// Fallback array for empty cart scenario

document.addEventListener('DOMContentLoaded', async () => {
  initLanguage();
  // Navigation and accessibility must be ready even on a slow catalogue connection.
  setupEventListeners();
  setupSharedAccessibility();
  checkLoginStatus();
  applyTranslations();
  setupFAQ();
  initHomeEnhancements();
  updateCartBadgeUI();
  renderCartDropdown(); // Initially render the hover dropdown if it exists
  initShowcaseSection(); // Dynamic showcase section renderer

  // Render based on what page we are on
  const grid = document.getElementById('product-grid');
  let homepageProducts;
  if(grid) {
    const category = grid.getAttribute('data-category');
    const isFeatured = grid.getAttribute('data-type') === 'featured';

    try {
      const existingProducts = grid.querySelector('.menu-item');
      if (!existingProducts) grid.innerHTML = Array(4).fill('<div class="product-card skeleton" style="height:350px; border-color:transparent;"></div>').join('');

      let url = '/api/products';
      if (category) url += `?category=${encodeURIComponent(category)}`;

      const response = await fetch(url);
      if (!response.ok) throw new Error('Catalogue request failed');
      const products = await response.json();
      if (!category) homepageProducts = products.slice();

      if (isFeatured) {
        const featuredProducts = products
          .filter(p => p.featured === 1)
          .sort((a, b) => a.name.localeCompare(b.name));
        const fallbackProducts = products
          .filter(p => p.image && !p.image.includes('placeholder'))
          .sort((a, b) => a.name.localeCompare(b.name))
          .slice(0, 4);
        renderProducts(featuredProducts.length ? featuredProducts : fallbackProducts);
      } else {
        renderProducts(products.sort((a, b) => a.name.localeCompare(b.name)));
      }
    } catch (err) {
      console.error("Failed to load products:", err);
      if (!grid.querySelector('.menu-item')) grid.innerHTML = `<p style='text-align:center;width:100%;grid-column:1/-1;color:#999;'>Products are temporarily unavailable. Please refresh the page or contact your nearest branch.</p>`;
    }
  }

  applyTranslations();
  syncCategoryCircleImages(homepageProducts);
  initCakeAnimation();


  // If on the cart.html page, render the cart list
  if(document.getElementById('cart-page-body')) {
    renderCartPage();
  }
});

function initLanguage() {
  const htmlTag = document.documentElement;
  htmlTag.setAttribute('dir', currentLang === 'ar' ? 'rtl' : 'ltr');
  htmlTag.setAttribute('lang', currentLang);
  if (currentLang === 'ar') {
    document.querySelectorAll('a[href="/menu.html"]').forEach(link => {
      link.href = '/menu.html?lang=ar';
    });
  }
}

function updateCartBadgeUI() {
  const count = cartItems.reduce((total, item) => total + item.qty, 0);
  document.querySelectorAll('.cart-badge').forEach(badge => {
    badge.textContent = count;
    badge.setAttribute('data-count', count);
  });
  document.getElementById('cart-btn')?.setAttribute('aria-label', `${translations[currentLang]['cart.view']}, ${count}`);
}

// One stack keeps nested product/size dialogs and the mobile drawer predictable.
const interactionLayers = [];
let savedPageScroll = null;
let inactiveBranches = [];
const focusableSelector = 'a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])';

function visibleControls(roots) {
  return roots.flatMap(root => [root, ...root.querySelectorAll(focusableSelector)])
    .filter((element, index, all) => all.indexOf(element) === index && element.matches(focusableSelector) &&
      !element.disabled && !element.closest('[inert]') && element.getClientRects().length &&
      getComputedStyle(element).visibility !== 'hidden');
}

function refreshInteractionLayers() {
  inactiveBranches.forEach(([element, inert]) => { element.inert = inert; });
  inactiveBranches = [];
  const layer = interactionLayers.at(-1);
  if (!layer) {
    if (savedPageScroll) {
      const saved = savedPageScroll;
      savedPageScroll = null;
      Object.entries(saved.styles).forEach(([property, value]) => { document.body.style[property] = value; });
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(saved.x, saved.y);
      document.documentElement.style.scrollBehavior = saved.scrollBehavior;
    }
    return;
  }
  if (!savedPageScroll) {
    const properties = ['position', 'top', 'left', 'right', 'width', 'overflow'];
    savedPageScroll = { x: window.scrollX, y: window.scrollY,
      scrollBehavior: document.documentElement.style.scrollBehavior,
      styles: Object.fromEntries(properties.map(property => [property, document.body.style[property]])) };
    Object.assign(document.body.style, { position: 'fixed', top: `-${savedPageScroll.y}px`, left: '0', right: '0', width: '100%', overflow: 'hidden' });
  }
  const preserve = [...layer.roots, document.getElementById('toast-container')].filter(Boolean);
  const disableBranches = parent => [...parent.children].forEach(element => {
    if (preserve.some(root => root === element || root.contains(element))) return;
    if (preserve.some(root => element.contains(root))) disableBranches(element);
    else if (!['SCRIPT', 'STYLE', 'LINK'].includes(element.tagName)) {
      inactiveBranches.push([element, element.inert]);
      element.inert = true;
    }
  });
  disableBranches(document.body);
}

function openInteractionLayer(element, roots, dismiss, initialFocus, returnFocus) {
  if (interactionLayers.some(layer => layer.element === element)) return;
  const layer = { element, roots, dismiss, trigger: returnFocus || document.activeElement };
  interactionLayers.push(layer);
  refreshInteractionLayers();
  let focusAttempts = 0;
  const focusInitialControl = () => {
    if (interactionLayers.at(-1) !== layer) return;
    const focusTarget = initialFocus || visibleControls(roots)[0] || element;
    if (!focusTarget.matches(focusableSelector)) focusTarget.setAttribute('tabindex', '-1');
    focusTarget.focus({ preventScroll: true });
    // visibility transitions can keep a newly opened dialog unfocusable for a frame.
    if (document.activeElement !== focusTarget && focusAttempts++ < 30) requestAnimationFrame(focusInitialControl);
  };
  focusInitialControl();
}

function closeInteractionLayer(element, { restoreFocus = true } = {}) {
  const index = interactionLayers.findIndex(layer => layer.element === element);
  if (index < 0) return;
  const wasTop = index === interactionLayers.length - 1;
  const [layer] = interactionLayers.splice(index, 1);
  refreshInteractionLayers();
  if (restoreFocus && wasTop) {
    const nextLayer = interactionLayers.at(-1);
    const target = layer.trigger?.isConnected && !layer.trigger.closest('[inert]')
      ? layer.trigger : nextLayer && visibleControls(nextLayer.roots)[0];
    target?.focus({ preventScroll: true });
  }
}

window.cathareiModal = {
  open(element, { onClose, initialFocus, returnFocus } = {}) {
    if (!element) return;
    const dialog = element.querySelector('.modal-content, .v-modal') || element;
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    const title = dialog.querySelector('h2, .modal-title');
    if (title && !dialog.hasAttribute('aria-labelledby')) {
      title.id ||= `${element.id || 'catharei-dialog'}-title`;
      dialog.setAttribute('aria-labelledby', title.id);
    }
    element.setAttribute('aria-hidden', 'false');
    const dismiss = onClose || (() => {
      element.classList.remove('active', 'is-open');
      window.cathareiModal.close(element);
    });
    element.cathareiDismiss = dismiss;
    if (!element.dataset.cathareiBackdrop && element.matches('.modal-overlay, .v-modal-bg')) {
      element.dataset.cathareiBackdrop = 'true';
      element.addEventListener('click', event => {
        if (event.target === element && interactionLayers.at(-1)?.element === element) element.cathareiDismiss?.();
      });
    }
    openInteractionLayer(element, [element], dismiss,
      initialFocus || dialog.querySelector('input:checked') || undefined, returnFocus);
  },
  close(element, options) {
    if (!element) return;
    closeInteractionLayer(element, options);
    element.setAttribute('aria-hidden', 'true');
  },
  dismiss(element) { element?.cathareiDismiss?.(); }
};

document.addEventListener('keydown', event => {
  const layer = interactionLayers.at(-1);
  if (!layer) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopImmediatePropagation();
    layer.dismiss();
  } else if (event.key === 'Tab') {
    const controls = visibleControls(layer.roots);
    const first = controls[0];
    const last = controls.at(-1);
    if (!first) { event.preventDefault(); return; }
    if (event.shiftKey && (document.activeElement === first || !controls.includes(document.activeElement))) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !controls.includes(document.activeElement))) {
      event.preventDefault(); first.focus();
    }
  }
}, true);

function setupSharedAccessibility() {
  document.querySelectorAll('.site-footer span[aria-label]').forEach(icon => {
    if (!icon.hasAttribute('role')) icon.setAttribute('role', 'img');
  });
  document.querySelectorAll('.bottom-nav-item[href$="cart.html"]').forEach(link => {
    if (!link.textContent.trim()) link.setAttribute('aria-label', translations[currentLang]['cart.view']);
  });
  document.querySelectorAll('.modal-overlay').forEach(modal => {
    modal.setAttribute('aria-hidden', String(!modal.classList.contains('active')));
    modal.querySelectorAll('.modal-close').forEach(button => {
      button.type = 'button';
      button.setAttribute('aria-label', currentLang === 'ar' ? 'إغلاق' : 'Close dialog');
      if (!button.hasAttribute('onclick')) button.addEventListener('click', () => window.cathareiModal.dismiss(modal));
    });
  });
  document.querySelectorAll('input, textarea, select').forEach(input => {
    if (!input.labels?.length && !input.hasAttribute('aria-label') && input.placeholder) input.setAttribute('aria-label', input.placeholder);
    if (input.type === 'email') { input.autocomplete ||= 'email'; input.inputMode = 'email'; }
    if (input.type === 'tel') { input.autocomplete ||= 'tel'; input.inputMode = 'tel'; input.dir = 'ltr'; }
  });
  let toastContainer = document.getElementById('toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    document.body.appendChild(toastContainer);
  }
  toastContainer.setAttribute('aria-live', 'polite');
  toastContainer.setAttribute('aria-atomic', 'false');
  const main = document.querySelector('main');
  if (main && !document.querySelector('.skip-link')) {
    main.id ||= 'main-content';
    const skip = document.createElement('a');
    skip.className = 'skip-link';
    skip.href = `#${main.id}`;
    skip.textContent = currentLang === 'ar' ? 'انتقل إلى المحتوى' : 'Skip to content';
    document.body.prepend(skip);
  }
}

function setupEventListeners() {
  let menuToggle = document.getElementById('mobile-menu-toggle');
  const navList = document.getElementById('nav-list');
  if(menuToggle && navList) {
    if (menuToggle.tagName !== 'BUTTON') {
      const button = document.createElement('button');
      [...menuToggle.attributes].forEach(attribute => button.setAttribute(attribute.name, attribute.value));
      button.innerHTML = menuToggle.innerHTML;
      menuToggle.replaceWith(button);
      menuToggle = button;
    }
    menuToggle.type = 'button';
    menuToggle.setAttribute('aria-controls', navList.id);
    const mobile = window.matchMedia('(max-width: 768px)');
    const backdrop = document.createElement('div');
    backdrop.className = 'nav-backdrop';
    backdrop.hidden = true;
    backdrop.setAttribute('aria-hidden', 'true');
    (document.querySelector('.site-header') || document.body).appendChild(backdrop);
    const setMenuOpen = (isOpen, restoreFocus = true) => {
      isOpen = isOpen && mobile.matches;
      navList.classList.toggle('active', isOpen);
      menuToggle.classList.toggle('is-active', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', currentLang === 'ar'
        ? (isOpen ? 'إغلاق القائمة' : 'فتح القائمة') : (isOpen ? 'Close navigation' : 'Open navigation'));
      backdrop.hidden = !isOpen;
      navList.inert = mobile.matches && !isOpen;
      if (mobile.matches) navList.setAttribute('aria-hidden', String(!isOpen));
      else navList.removeAttribute('aria-hidden');
      if (isOpen) openInteractionLayer(navList, [menuToggle, navList, backdrop], () => setMenuOpen(false), navList.querySelector('a[href],button,input'), menuToggle);
      else {
        closeInteractionLayer(navList, { restoreFocus });
        navList.inert = mobile.matches;
        navList.querySelectorAll('.has-dropdown.open').forEach(parent => {
          parent.classList.remove('open');
          parent.querySelector(':scope > button')?.setAttribute('aria-expanded', 'false');
        });
      }
    };
    menuToggle.addEventListener('click', () => setMenuOpen(!navList.classList.contains('active')));
    backdrop.addEventListener('click', () => setMenuOpen(false));
    navList.addEventListener('click', event => { if (event.target.closest('a[href]')) setMenuOpen(false, false); });
    mobile.addEventListener('change', () => setMenuOpen(false, false));
    window.addEventListener('pagehide', () => setMenuOpen(false, false));
    setMenuOpen(false, false);
  }

  // Search Toggle
  const searchBtn = document.getElementById('search-btn');
  const searchContainer = document.getElementById('search-container');
  const searchInput = document.getElementById('search-input');
  if(searchBtn && searchContainer && searchInput) {
    const searchDesktopParent = searchContainer.parentNode;
    const searchDesktopNext = searchContainer.nextSibling;
    const searchMobile = window.matchMedia('(max-width: 768px)');
    const searchItem = document.createElement('li');
    searchItem.className = 'nav-search-item';
    searchBtn.setAttribute('aria-controls', searchInput.id);
    searchBtn.setAttribute('aria-expanded', 'false');
    searchInput.type = 'search';
    searchInput.enterKeyHint = 'search';
    searchInput.tabIndex = -1;
    const submitSearch = () => {
      if (!searchInput.value.trim()) { searchInput.focus(); return; }
      const query = new URLSearchParams({ q: searchInput.value.trim() });
      if (currentLang === 'ar') query.set('lang', 'ar');
      window.location.href = `/menu.html?${query}`;
    };
    const placeSearch = () => {
      if (!navList) return;
      if (searchMobile.matches) {
        searchItem.appendChild(searchContainer);
        navList.prepend(searchItem);
        searchContainer.classList.add('active');
        searchInput.tabIndex = 0;
        searchBtn.setAttribute('aria-expanded', 'true');
      } else {
        searchDesktopParent.insertBefore(searchContainer, searchDesktopNext);
        searchItem.remove();
        searchContainer.classList.remove('active');
        searchInput.tabIndex = -1;
        searchBtn.setAttribute('aria-expanded', 'false');
      }
    };
    searchMobile.addEventListener('change', placeSearch);
    placeSearch();
    searchBtn.addEventListener('click', () => {
      if (searchMobile.matches) { submitSearch(); return; }
      const open = searchContainer.classList.toggle('active');
      searchBtn.setAttribute('aria-expanded', String(open));
      searchInput.tabIndex = open ? 0 : -1;
      if(open) searchInput.focus();
    });
    searchInput.addEventListener('keydown', event => {
      if (event.key === 'Enter' && searchInput.value.trim()) {
        event.preventDefault();
        submitSearch();
      } else if (event.key === 'Escape') {
        searchContainer.classList.remove('active');
        searchBtn.setAttribute('aria-expanded', 'false');
        searchInput.tabIndex = -1;
        searchBtn.focus();
      }
    });
  }

  // Cart Button Redirection
  const cartBtn = document.getElementById('cart-btn');
  if(cartBtn) {
    cartBtn.setAttribute('aria-label', translations[currentLang]['cart.view']);
    cartBtn.addEventListener('click', () => {
      const cartUrl = '/navigation/cart.html';
      // Do not redirect if we are already on the cart page (pathname ends with cart.html)
      if(!window.location.pathname.endsWith('cart.html')) {
         window.location.href = cartUrl;
      }
    });
  }

  // Account Button Redirection
  const accountBtn = document.getElementById('account-btn');
  if(accountBtn) {
    accountBtn.setAttribute('aria-label', currentLang === 'ar' ? 'الحساب' : 'Account');
    accountBtn.addEventListener('click', () => {
      handleAccountClick();
    });
  }

  // Keep the existing dropdowns, adding touch and keyboard operation.
  const dropdownParents = document.querySelectorAll('.has-dropdown');
  dropdownParents.forEach((parent, index) => {
    const button = parent.querySelector(':scope > button');
    const dropdown = parent.querySelector(':scope > .dropdown-menu');
    if (!button || !dropdown) return;
    dropdown.id ||= `navigation-dropdown-${index}`;
    button.type = 'button';
    button.setAttribute('aria-controls', dropdown.id);
    button.setAttribute('aria-expanded', 'false');
    const setExpanded = open => {
      parent.classList.toggle('open', open);
      button.setAttribute('aria-expanded', String(open));
    };
    button.addEventListener('click', () => {
      const open = !parent.classList.contains('open');
      dropdownParents.forEach(other => {
        if (other !== parent) {
          other.classList.remove('open');
          other.querySelector(':scope > button')?.setAttribute('aria-expanded', 'false');
        }
      });
      setExpanded(open);
    });
    parent.addEventListener('keydown', event => {
      if (event.key === 'Escape') { event.preventDefault(); setExpanded(false); button.focus(); }
    });
    parent.addEventListener('focusout', event => { if (!parent.contains(event.relatedTarget) && window.innerWidth > 768) setExpanded(false); });
    parent.addEventListener('pointerenter', () => { if (matchMedia('(hover: hover)').matches && window.innerWidth > 768) button.setAttribute('aria-expanded', 'true'); });
    parent.addEventListener('pointerleave', () => { if (!parent.classList.contains('open')) button.setAttribute('aria-expanded', 'false'); });
    document.addEventListener('click', event => { if (!parent.contains(event.target)) setExpanded(false); });
    dropdown.querySelectorAll('button').forEach(option => { option.type = 'button'; });
  });
  document.querySelectorAll('.nav').forEach(nav => {
    if (!nav.hasAttribute('aria-label')) nav.setAttribute('aria-label', currentLang === 'ar' ? 'القائمة الرئيسية' : 'Main navigation');
  });
  const couponArea = document.getElementById('cart-coupon-area');
  if (couponArea) {
    const input = couponArea.querySelector('input');
    const feedback = document.createElement('p');
    feedback.id = 'cart-coupon-feedback';
    feedback.className = 'cart-coupon-feedback';
    feedback.setAttribute('role', 'status');
    feedback.hidden = true;
    couponArea.after(feedback);
    input.setAttribute('aria-describedby', feedback.id);
    input.autocomplete = 'off';
    input.spellcheck = false;
    const applyCoupon = () => {
      // No coupon validation API exists; never imply a discount was accepted.
      feedback.textContent = input.value.trim()
        ? (currentLang === 'ar' ? 'تعذر تطبيق هذا الرمز. يرجى التواصل مع أقرب فرع للمساعدة.' : 'This coupon could not be applied. Please contact your nearest branch for help.')
        : (currentLang === 'ar' ? 'أدخل رمز الخصم.' : 'Enter a coupon code.');
      feedback.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      input.focus();
    };
    couponArea.querySelector('[data-i18n="cart.apply"]')?.addEventListener('click', applyCoupon);
    input.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); applyCoupon(); } });
    input.addEventListener('input', () => { input.removeAttribute('aria-invalid'); feedback.hidden = true; });
    couponArea.querySelector('[data-i18n="cart.update"]')?.addEventListener('click', () => {
      renderCartPage();
      showToast(currentLang === 'ar' ? 'السلة محدثة.' : 'Your cart is up to date.');
    });
  }
}

async function syncCategoryCircleImages(existingProducts) {
  const circles = document.querySelectorAll('.category-circle-item');
  if (circles.length === 0) return;

  try {
    let products = existingProducts;
    if (!products) {
      const res = await fetch('/api/products');
      if (!res.ok) return;
      products = await res.json();
    }

    circles.forEach(circle => {
      const categoryId = circle.getAttribute('data-category');
      if (!categoryId) return;

      const img = circle.querySelector('.category-img');
      if (!img) return;

      // Find the first product in this category
      const product = products.find(p => p.category === categoryId);
      if (product && product.image) {
        let imgSrc = window.cathareiMedia?.photo(product.image) || product.image;
        if (imgSrc === window.cathareiMedia?.fallback) return;
        if (!imgSrc.startsWith('http') && !imgSrc.startsWith('/') && !imgSrc.startsWith('data:')) {
          imgSrc = '/' + imgSrc;
        }
        if (new URL(imgSrc, window.location.href).href !== img.src) {
          // A changed CMS image must not retain candidates for the previous photo.
          img.removeAttribute('srcset');
          img.removeAttribute('sizes');
          const candidates = window.cathareiMedia?.candidates(imgSrc);
          if (candidates) {
            img.sizes = '220px';
            img.srcset = candidates;
          }
          img.src = imgSrc;
        }
      }
    });
  } catch (err) {
    console.error("Failed to sync category images:", err);
  }
}

function setupFAQ() {
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item, index) => {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    if(question) {
      if (answer) {
        answer.id ||= `faq-answer-${index}`;
        question.setAttribute('aria-controls', answer.id);
        answer.hidden = !item.classList.contains('active');
      }
      question.setAttribute('aria-expanded', String(item.classList.contains('active')));
      question.addEventListener('click', () => {
        // close others (optional, but requested accordion style often implements this)
        faqItems.forEach(otherItem => {
          if(otherItem !== item) {
            otherItem.classList.remove('active');
            const otherQuestion = otherItem.querySelector('.faq-question');
            if (otherQuestion) otherQuestion.setAttribute('aria-expanded', 'false');
            const otherAnswer = otherItem.querySelector('.faq-answer');
            if (otherAnswer) otherAnswer.hidden = true;
          }
        });
        item.classList.toggle('active');
        question.setAttribute('aria-expanded', String(item.classList.contains('active')));
        if (answer) answer.hidden = !item.classList.contains('active');
      });
    }
  });
}

function initHomeEnhancements() {
  const header = document.querySelector('.home-page .site-header');
  if (header) {
    const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  const sections = document.querySelectorAll('.reveal-section');
  if (!sections.length) return;

  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    sections.forEach(section => section.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

  sections.forEach(section => observer.observe(section));
}

// Mirrors productPath() in catalogue-seo.js.
function productPath(product) {
  const slug = String(product.name || '').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'item';
  return `/menu/${slug}-${encodeURIComponent(product.id)}${currentLang === 'ar' ? '?lang=ar' : ''}`;
}

function renderProducts(productsList) {
  const grid = document.getElementById('product-grid');
  // Keep the server-rendered links usable if an enhancement resource failed.
  if (!grid || !window.cathareiMedia) return;
  grid.innerHTML = '';

  if(productsList.length === 0) {
    grid.innerHTML = `<div style='grid-column:1/-1;text-align:center;padding:60px 20px;color:#666;'>
      <svg width="48" height="48" viewBox="0 0 24 24" fill="#333" style="margin-bottom:16px;display:block;margin-left:auto;margin-right:auto;"><path d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z"/></svg>
      <p style="font-family:'Playfair Display',serif;font-size:1.2rem;color:#D4AF37;margin-bottom:8px;">No products found</p>
    </div>`;
    return;
  }

  const media = window.cathareiMedia;
  productsList.forEach(row => {
    const product = currentLang === 'ar' && window.cathareiArabicCatalogue
      ? window.cathareiArabicCatalogue.localize(row) : row;
    const card = document.createElement('div');
    card.className = 'menu-item';
    card.id = `product-${product.id}`;

    // Dynamic naming handling for database
    let titleText = product.name;
    if (currentLang === 'ar' && product.name_ar) {
        titleText = product.name_ar;
    } else if (product.nameKey && translations[currentLang][product.nameKey]) {
        titleText = translations[currentLang][product.nameKey];
    }

    let descriptionText = product.description?.trim() === 'T' ? '' : product.description || '';
    if (currentLang === 'ar' && product.description_ar) {
        descriptionText = product.description_ar;
    }

    const image = media.photo(product.image);
    const imageAttributes = media.attributes(image, titleText);
    const currency = currentLang === 'ar' ? 'ر.ق' : 'QAR';

    // Premium pricing logic (handling variants)
    let priceHTML = product.price ? `${currency} ${parseFloat(product.price).toFixed(2)}` : '';
    if (product.variants && product.variants !== 'null') {
      try {
        const variants = typeof product.variants === 'string' ? JSON.parse(product.variants) : product.variants;
        if (variants) {
          const disabled = variants._disabled || [];
          const allSizes = ['small', 'medium', 'large'];

          const activeVariants = allSizes
            .filter(s => variants[s] !== undefined && !disabled.includes(s))
            .map(s => {
              const name = currentLang === 'ar' ? { small: 'صغير', medium: 'وسط', large: 'كبير' }[s] : s.charAt(0).toUpperCase() + s.slice(1);
              return `${name}: ${Number(variants[s])}`;
            });

          if (activeVariants.length > 0) {
            priceHTML = `<span style="font-size:0.8rem; font-weight:600;">${currency} ${activeVariants.join(', ')}</span>`;
          }
        }
      } catch (e) { console.error("Error parsing variants", e); }
    }

    const variantsData = typeof product.variants === 'string' ? product.variants : JSON.stringify(product.variants) || '';
    const addButton = '<button class="menu-add-button add-to-cart" type="button" data-i18n="btn.addCart">Add to cart</button>';

    // Category pages use the same editorial card language as the full menu.
    if (document.body.classList.contains('menu-page')) {
      card.innerHTML = `
        <div class="menu-product-media">
          <img loading="lazy" decoding="async" ${imageAttributes}>
        </div>
        <div class="menu-item-info">
          <h2 class="menu-item-name"><a href="${productPath(product)}"></a></h2>
          <div class="menu-item-price">${priceHTML}</div>
          <p class="menu-item-desc"></p>
          <div class="menu-item-actions">${addButton}</div>
        </div>`;
    } else {
      card.innerHTML = `
        <img loading="lazy" class="menu-item-img" ${imageAttributes}>
        <div class="menu-item-info">
          <div>
            <div class="menu-item-name"><a href="${productPath(product)}"></a></div>
            <div class="menu-item-price">${priceHTML}</div>
            <div class="menu-item-desc"></div>
          </div>
          ${addButton}
        </div>`;
    }
    card.querySelector('.menu-item-name a').textContent = titleText;
    card.querySelector('.menu-item-desc').textContent = descriptionText;
    card.querySelector('.menu-add-button').addEventListener('click', event => {
      addToCart(event, String(product.id), product.name, Number(product.price || 0), image, variantsData);
    });
    grid.appendChild(card);

  });


}

let pendingVariantItem = null;

function addToCart(e, id, name, price, image, variantsData) {
  if(e) e.preventDefault();

  if (variantsData && variantsData !== 'null' && variantsData !== '') {
    try {
      const variants = JSON.parse(variantsData);
      openVariantModal(id, name, price, image, variants, e?.currentTarget);
      return;
    } catch(err) { console.error("Error with variantsData", err); }
  }

  const trigger = e?.currentTarget;
  if (trigger instanceof HTMLButtonElement) {
    if (trigger.dataset.cartPending) return;
    trigger.dataset.cartPending = 'true';
    setTimeout(() => { delete trigger.dataset.cartPending; }, 450);
  }

  // Check if item exists in cart already
  let existingItem = cartItems.find(item => item.id === id);
  if(existingItem) {
    existingItem.qty += 1;
  } else {
    cartItems.push({ id, name, price, image, qty: 1 });
  }

  finalizeCartAddition();
  window.cathareiAnalytics.track('add_to_cart', [{ id, name, price, qty: 1 }]);
}

function openVariantModal(id, name, price, image, variants, returnFocus) {
  pendingVariantItem = { id, name, price, image, variants };
  const modal = document.getElementById('variant-modal');
  const optionsWrap = document.getElementById('variant-options');
  if(!modal || !optionsWrap) return;

  let html = '';
  const disabled = variants._disabled || [];
  const availableSizes = Object.keys(variants).filter(key => key !== '_disabled' && !disabled.includes(key));

  availableSizes.forEach((size, index) => {
    const label = currentLang === 'ar'
      ? ({ small: 'صغير', medium: 'وسط', large: 'كبير' }[size] || size)
      : size.charAt(0).toUpperCase() + size.slice(1);
    html += `
      <label style="display: flex; align-items: center; gap: 12px; padding: 12px 15px; background: rgba(255,255,255,0.03); border: 1px solid #333; border-radius: 8px; cursor: pointer; transition: all 0.2s;">
        <input type="radio" name="product-size" value="${size}" style="accent-color: var(--color-accent); width: 18px; height: 18px;" ${index === 0 ? 'checked' : ''}>
        <div style="flex: 1;">
          <div style="font-weight: 600; color: #fff;">${label}</div>
          <div style="font-size: 0.85rem; color: var(--color-accent);">${currentLang === 'ar' ? 'ر.ق' : 'Qr'} ${Number(variants[size]).toFixed(2)}</div>
        </div>
      </label>
    `;
  });

  optionsWrap.innerHTML = html;
  optionsWrap.setAttribute('role', 'radiogroup');
  optionsWrap.setAttribute('aria-label', translations[currentLang]['menu.selectSize']);
  const confirmButton = modal.querySelector('button[onclick="confirmVariantAddToCart()"]');
  if (confirmButton) confirmButton.disabled = !availableSizes.length;
  if (!availableSizes.length) {
    optionsWrap.textContent = currentLang === 'ar' ? 'لا توجد أحجام متاحة حالياً.' : 'No sizes are currently available.';
  }
  modal.classList.add('active');
  window.cathareiModal.open(modal, { onClose: closeVariantModal, returnFocus });
}

function closeVariantModal() {
  const modal = document.getElementById('variant-modal');
  if(modal) {
    modal.classList.remove('active');
    window.cathareiModal.close(modal);
  }
  pendingVariantItem = null;
}

function confirmVariantAddToCart() {
  if (!pendingVariantItem) return;

  const selectedRadio = document.querySelector('input[name="product-size"]:checked');
  if (!selectedRadio) return;

  const size = selectedRadio.value;
  const sizeLabel = size.charAt(0).toUpperCase() + size.slice(1);
  const price = pendingVariantItem.variants[size];
  const uniqueId = `${pendingVariantItem.id}_${size}`;
  const nameWithVariant = `${pendingVariantItem.name} (${sizeLabel})`;

  // Add to cart with unique ID and name
  let existingItem = cartItems.find(item => item.id === uniqueId);
  if(existingItem) {
    existingItem.qty += 1;
  } else {
    cartItems.push({ 
      id: uniqueId, 
      name: nameWithVariant, 
      price: price, 
      image: pendingVariantItem.image, 
      qty: 1 
    });
  }

  closeVariantModal();
  finalizeCartAddition();
  window.cathareiAnalytics.track('add_to_cart', [{ id: uniqueId, name: nameWithVariant, price, qty: 1 }]);
}

function finalizeCartAddition() {
  // Save to persistent storage
  localStorage.setItem('catharei-cart-data', JSON.stringify(cartItems));

  // Update UI Elements
  updateCartBadgeUI();
  const badge = document.getElementById('cart-badge');
  if(badge) {
    badge.classList.remove('pop');
    void badge.offsetWidth; 
    badge.classList.add('pop');
  }

  showToast(translations[currentLang]["toast.added"] || "Item added to cart");
  renderCartDropdown(); // Refresh the DOM elements on the dropdown
}

function removeFromCart(id) {
  const index = cartItems.findIndex(item => item.id === id);
  const removed = cartItems[index];
  if (!removed) return;
  cartItems = cartItems.filter(item => item.id !== id);
  localStorage.setItem('catharei-cart-data', JSON.stringify(cartItems));
  window.cathareiAnalytics.track('remove_from_cart', [removed]);
  updateCartBadgeUI();
  renderCartDropdown();
  if(document.getElementById('cart-page-body')) {
    renderCartPage();
  }
  const toast = showToast(currentLang === 'ar' ? 'تمت إزالة المنتج من السلة' : 'Item removed from cart') || document.querySelector('#toast-container .toast:last-child');
  if (!toast) return;
  const undo = document.createElement('button');
  undo.type = 'button';
  undo.className = 'toast-undo';
  undo.textContent = currentLang === 'ar' ? 'تراجع' : 'Undo';
  undo.addEventListener('click', () => {
    const existing = cartItems.find(item => item.id === removed.id);
    if (existing) existing.qty += removed.qty;
    else cartItems.splice(Math.min(index, cartItems.length), 0, removed);
    localStorage.setItem('catharei-cart-data', JSON.stringify(cartItems));
    window.cathareiAnalytics.track('add_to_cart', [removed]);
    updateCartBadgeUI();
    renderCartDropdown();
    renderCartPage();
    toast.remove();
  }, { once: true });
  toast.appendChild(undo);
}

function updateCartQuantity(id, delta) {
  const focused = document.activeElement;
  const action = focused?.dataset.cartAction;
  let existingItem = cartItems.find(item => item.id === id);
  if(existingItem) {
    if(existingItem.qty + delta <= 0) {
      removeFromCart(id);
      return;
    }
    existingItem.qty += delta;
    window.cathareiAnalytics.track(delta > 0 ? 'add_to_cart' : 'remove_from_cart', [{ ...existingItem, qty: Math.abs(delta) }]);
  }
  localStorage.setItem('catharei-cart-data', JSON.stringify(cartItems));
  updateCartBadgeUI();
  renderCartDropdown();
  if(document.getElementById('cart-page-body')) {
    renderCartPage();
    if (action) {
      const row = [...document.querySelectorAll('[data-cart-id]')].find(element => element.dataset.cartId === id);
      row?.querySelector(`[data-cart-action="${action}"]`)?.focus({ preventScroll: true });
    }
  }
}

async function initShowcaseSection() {
  const container = document.getElementById('showcase-section');
  if (!container) return;

  try {
    const res = await fetch('/api/showcase');
    if (!res.ok) return;
    const cfg = await res.json();
    if (!cfg || cfg.enabled === 0) {
      container.style.display = 'none';
      return;
    }

    const items = [];
    if (cfg.trending && cfg.trending.enabled !== 0) items.push({ type: 'trending', ...cfg.trending });
    if (cfg.newArrival && cfg.newArrival.enabled !== 0) items.push({ type: 'newArrival', ...cfg.newArrival });

    if (items.length === 0) {
      container.style.display = 'none';
      return;
    }

    const isAr = currentLang === 'ar';
    const sectionTitle = translations[currentLang]?.["showcase.title"] || (isAr ? "إبداعاتنا المتميزة" : "Handcrafted Highlights");
    const sectionSubtitle = translations[currentLang]?.["showcase.subtitle"] || (isAr ? "استكشف أحدث ابتكاراتنا والأصناف الأكثر طلباً طازجة يومياً" : "Experience our signature trending & newly arrived artisanal creations");

    let cardsHtml = '';
    const allowAutoplay = !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData;


    items.forEach(item => {
      const badgeText = item.badge || (item.type === 'trending' ? (isAr ? 'الأكثر طلباً' : 'Trending Now') : (isAr ? 'وصل حديثاً' : 'Just In'));
      const videoSrc = item.videoUrl || '';
      const posterSrc = item.posterUrl || '';
      const ctaText = item.ctaText || (isAr ? 'اطلب الآن' : 'Order Now');
      const ctaUrl = item.ctaUrl || 'navigation/Arabic_sweets.html';
      const priceText = item.price || '';

      cardsHtml += `
        <div class="showcase-card showcase-card-${item.type}">
          <div class="showcase-badge-wrap">
            <span class="showcase-badge badge-${item.type}">${badgeText}</span>
            ${priceText ? `<span class="showcase-price-tag">${priceText}</span>` : ''}
          </div>

          <div class="showcase-media-container">
            ${videoSrc ? `
              <video class="showcase-video"
                     src="${videoSrc}"
                     preload="none"
                     poster="${posterSrc || '/images/background/hero_spread.webp'}"
                     muted
                     playsinline
                     loop
                     aria-label="${item.title || 'Product Showcase Video'}">
                <source src="${videoSrc}">
                Your browser does not support video playback.
              </video>
              <img loading="lazy" src="${posterSrc || 'images/background/hero_spread.webp'}" alt="${item.title}" class="showcase-poster-img" style="display:none; position:absolute; inset:0; width:100%; height:100%; object-fit:cover;">
              <button class="showcase-video-toggle" type="button" onclick="toggleShowcaseVideoPlay(this)" aria-label="Play video">
                <svg class="icon-pause" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" style="display:none;"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                <svg class="icon-play" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              </button>
            ` : `
              <img loading="lazy" src="${posterSrc || 'images/background/hero_spread.webp'}" alt="${item.title}" class="showcase-poster-img">
            `}
          </div>

          <div class="showcase-card-body">
            <h3 class="showcase-item-title">${item.title}</h3>
            ${item.subtitle ? `<p class="showcase-item-subtitle">${item.subtitle}</p>` : ''}
            ${item.description ? `<p class="showcase-item-desc">${item.description}</p>` : ''}
            <div class="showcase-card-footer">
              <a href="${ctaUrl}" class="btn-solid-gold showcase-cta-btn">
                <span>${ctaText}</span> &rarr;
              </a>
            </div>
          </div>
        </div>
      `;

    });

    container.innerHTML = `
      <div class="container section-padding" style="padding-top: 40px; padding-bottom: 60px;">
        <div class="section-head text-center" style="margin-bottom: 2.5rem;">
          <h2>${sectionTitle}</h2>
          <p>${sectionSubtitle}</p>
        </div>
        <div class="showcase-grid count-${items.length}">
          ${cardsHtml}
        </div>
      </div>
    `;
    container.style.display = 'block';

    // Keep the established video treatment, but only play while visible.
    container.querySelectorAll('video').forEach(video => {
      video.muted = true;
      video.loop = true;
      video.playsInline = true;

      const mediaBox = video.closest('.showcase-media-container');
      const fallbackImg = mediaBox ? mediaBox.querySelector('.showcase-poster-img') : null;
      const toggleBtn = mediaBox ? mediaBox.querySelector('.showcase-video-toggle') : null;

      const triggerPlayback = () => {
        if (!video.src || video.src.endsWith('/')) return;
        const p = video.play();
        if (p !== undefined) {
          p.then(() => {
            video.style.display = 'block';
            if (fallbackImg) fallbackImg.style.display = 'none';
          }).catch(err => {
            console.warn("Video play failed (unsupported codec or autoplay restriction):", err);
            if (fallbackImg && (!video.videoWidth || video.readyState < 2)) {
              video.style.display = 'none';
              if (toggleBtn) toggleBtn.style.display = 'none';
              fallbackImg.style.display = 'block';
            }
          });
        }
      };

      video.addEventListener('error', () => {
        console.warn("Video load error for:", video.src);
        if (fallbackImg) {
          video.style.display = 'none';
          if (toggleBtn) toggleBtn.style.display = 'none';
          fallbackImg.style.display = 'block';
        }
      });

      const syncToggle = () => {
        if (!toggleBtn) return;
        toggleBtn.setAttribute('aria-label', video.paused ? 'Play video' : 'Pause video');
        toggleBtn.querySelector('.icon-pause').style.display = video.paused ? 'none' : 'inline-block';
        toggleBtn.querySelector('.icon-play').style.display = video.paused ? 'inline-block' : 'none';
      };
      video.addEventListener('play', syncToggle);
      video.addEventListener('pause', syncToggle);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(entries => {
          const visible = entries.some(entry => entry.isIntersecting);
          if (visible && allowAutoplay && !video.dataset.userPaused && !document.hidden) triggerPlayback();
          else if (!visible) video.pause();
        }, { threshold: 0.25 }).observe(video);
      } else if (allowAutoplay) triggerPlayback();
      document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); });
    });



  } catch (err) {
    console.error("Failed to load showcase section:", err);
  }
}

function toggleShowcaseVideoPlay(btn) {
  const container = btn.closest('.showcase-media-container');
  if (!container) return;
  const video = container.querySelector('video');
  if (!video) return;

  const pauseIcon = btn.querySelector('.icon-pause');
  const playIcon = btn.querySelector('.icon-play');

  if (video.paused) {
    delete video.dataset.userPaused;
    video.muted = true;
    video.play().then(() => {
      if (pauseIcon) pauseIcon.style.display = 'inline-block';
      if (playIcon) playIcon.style.display = 'none';
    }).catch(err => console.error("Play error:", err));
  } else {
    video.dataset.userPaused = 'true';
    video.pause();
    if (pauseIcon) pauseIcon.style.display = 'none';
    if (playIcon) playIcon.style.display = 'inline-block';
  }
}

function renderCartDropdown() {
  const dropdown = document.getElementById('cart-dropdown');
  if(!dropdown) return;

  const emptyText = translations[currentLang]?.['cart.empty'] || "Your cart is empty";
  const totalText = translations[currentLang]?.['cart.total'] || "Total:";
  const viewCartText = currentLang === 'ar' ? 'عرض السلة' : 'View Cart';

  if(cartItems.length === 0) {
    dropdown.innerHTML = `<div style="padding:15px;text-align:center;color:#999;font-size:0.9rem;">${emptyText}</div>`;
    return;
  }

  let html = '<div class="cart-dropdown-list">';
  let total = 0;
  cartItems.forEach(item => {
    let sub = item.price * item.qty;
    total += sub;
    // Determine path depth dynamically based on where we are, but handle absolute URLs correctly
    let imgPath = item.image;
    if (imgPath && !/^(https?:|data:|\/)/.test(imgPath)) imgPath = '/' + imgPath.replace(/^(\.\.\/)+/, '');

    html += `
      <div class="cart-dropdown-item">
        <img loading="lazy" src="${imgPath}" alt="${item.name}">
        <div class="cart-dropdown-info">
          <div class="cart-dropdown-title">${item.name}</div>
          <div class="cart-dropdown-price">${item.qty} x Qr ${item.price.toFixed(2)}</div>
        </div>
        <button class="cart-dropdown-remove" type="button" aria-label="${currentLang === 'ar' ? 'إزالة المنتج' : 'Remove item'}" onclick="removeFromCart('${item.id}')">&times;</button>
      </div>
    `;
  });
  html += '</div>';

  // Calculate relative URL to cart page correctly depending on current directory
  const cartUrl = '/navigation/cart.html';

  html += `
    <div class="cart-dropdown-footer">
      <div class="cart-dropdown-total">
        <span>${totalText}</span>
        <span>Qr ${total.toFixed(2)}</span>
      </div>
      <a href="${cartUrl}" class="btn btn-primary" style="display:block; text-align:center; padding:8px 0; margin-top:10px;">${viewCartText}</a>
    </div>
  `;
  dropdown.innerHTML = html;
}

function renderCartPage() {
  const container = document.getElementById('cart-page-body');
  const totalsBox = document.getElementById('cart-page-totals');
  const headerRow = document.getElementById('cart-table-header-row');
  const couponArea = document.getElementById('cart-coupon-area');

  if(!container || !totalsBox) return;
  const text = key => translations[currentLang][key];
  const totalsTitle = currentLang === 'ar' ? 'إجمالي السلة' : 'Cart totals';

  if(cartItems.length === 0) {
    if (headerRow) headerRow.style.display = 'none';
    if (couponArea) couponArea.style.display = 'none';
    container.innerHTML = `<p style="padding: 20px 0; color: #999;">${currentLang === 'ar' ? text('cart.empty') : 'Your cart is currently empty. Explore our sweets!'}</p>`;
    totalsBox.innerHTML = `
      <h3 style="margin-bottom:20px; font-size:1.2rem;">${totalsTitle}</h3>
      <div style="display:flex; justify-content:space-between; margin-bottom:15px; border-bottom:1px solid #ddd; padding-bottom:15px;">
        <span>${text('cart.subtotal')}</span>
        <span>Qr 0.00</span>
      </div>
      <div style="display:flex; justify-content:space-between; margin-bottom:25px; font-weight:bold;">
        <span>${text('checkout.total')}</span>
        <span>Qr 0.00</span>
      </div>
      <button class="btn btn-primary" style="width:100%; opacity:0.5; cursor:not-allowed;" disabled>${text('cart.checkout')}</button>
    `;
    return;
  }

  if (headerRow) headerRow.style.display = 'grid';
  if (couponArea) couponArea.style.display = 'flex';

  let html = '';
  let subtotal = 0;
  cartItems.forEach(item => {
    subtotal += item.price * item.qty;
    html += `
      <div class="cart-table-row" data-cart-id="${item.id}">
        <div class="cart-col-product">
          <img loading="lazy" src="${item.image}" alt="${item.name}">
          <div class="cart-item-meta">
            <h4>${item.name}</h4>
            <span class="price-strikethrough" style="display:none;"></span>
            <span class="price-actual">Qr ${item.price.toFixed(2)}</span>
          </div>
        </div>
        <div class="cart-col-qty">
          <div class="qty-adjuster">
             <button type="button" data-cart-action="decrease" aria-label="${currentLang === 'ar' ? 'تقليل الكمية' : 'Decrease quantity'}" onclick="updateCartQuantity('${item.id}', -1)">-</button>
             <input type="text" value="${item.qty}" aria-label="${text('cart.qty')}" readonly tabindex="-1">
             <button type="button" data-cart-action="increase" aria-label="${currentLang === 'ar' ? 'زيادة الكمية' : 'Increase quantity'}" onclick="updateCartQuantity('${item.id}', 1)">+</button>
          </div>
        </div>
        <div class="cart-col-subtotal">
          <span class="subtotal-val">Qr ${(item.price * item.qty).toFixed(2)}</span>
        </div>
        <div class="cart-col-remove">
          <button type="button" onclick="removeFromCart('${item.id}')" aria-label="${currentLang === 'ar' ? 'إزالة المنتج' : 'Remove item'}">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
          </button>
        </div>
      </div>
    `;
  });
  container.innerHTML = html;

  // Render totals
  totalsBox.innerHTML = `
    <h3 style="margin-bottom:20px; font-size:1.2rem; border-bottom:1px solid #e0e0e0; padding-bottom:15px;">${totalsTitle}</h3>

    <div style="display:flex; justify-content:space-between; margin-bottom:15px; font-size:0.95rem;">
      <span>${text('cart.subtotal')}</span>
      <span>Qr ${subtotal.toFixed(2)}</span>
    </div>


    <div style="display:flex; justify-content:space-between; margin-bottom:25px; font-weight:bold; font-size:1.1rem;">
      <span>${text('checkout.total')}</span>
      <div style="text-align:right;">
         <span>Qr ${subtotal.toFixed(2)} <small style="display:block;font-size:0.7rem;font-weight:normal;color:#999;">(includes Qr 0.00 VAT)</small></span>
      </div>
    </div>

    <button class="btn" style="width:100%; background-color:#D4AF37; color:white; border-radius:5px; padding:12px;" onclick="window.location.href='../checkout.html'">${text('cart.checkout')}</button>
  `;
}

function showToast(message, type = 'success', duration = type === 'success' ? 7000 : 5000) {
  let container = document.getElementById('toast-container');
  if(!container) {
     container = document.createElement('div');
     container.id = 'toast-container';
     document.body.appendChild(container);
  }

  const icons = {
    success: '<svg class="toast-icon" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>',
    error: '<svg class="toast-icon" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>',
    warning: '<svg class="toast-icon" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>'
  };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
  toast.innerHTML = `
    ${icons[type] || icons.success}
    <span>${message}</span>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('fade-out');
    setTimeout(() => {
      toast.remove();
    }, 400);
  }, duration);
  return toast;
}

window.setLanguage = function(langCode) {
  if (!['en', 'ar'].includes(langCode)) return;
  if(langCode === currentLang) return;
  const urlParams = new URLSearchParams(window.location.search);
  urlParams.set('lang', langCode);
  window.location.search = urlParams.toString();
};

function applyTranslations() {
  const dictionary = translations[currentLang];

  const elements = document.querySelectorAll('[data-i18n]');
  elements.forEach(el => {
    const key = el.getAttribute('data-i18n');
    if(dictionary[key] !== undefined) {
      el.textContent = dictionary[key];
    }
  });

  const inputs = document.querySelectorAll('[data-i18n-ph]');
  inputs.forEach(input => {
    const key = input.getAttribute('data-i18n-ph');
    if(dictionary[key]) {
      input.placeholder = dictionary[key];
    }
  });

  // Metadata stays aligned with the canonical server-rendered page.

}


// --- Cake Scroll Animation ---
function initCakeAnimation() {
  const canvas = document.getElementById('cake-canvas');
  const section = document.getElementById('cake-scroll-section');
  const textOverlay = document.getElementById('cake-scroll-text');

  if (!canvas || !section) return;

  const context = canvas.getContext('2d');
  if (!context) return;
  const staticSequence = window.matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
  if (staticSequence) {
    section.classList.add('is-static-sequence');
    if (textOverlay) textOverlay.style.opacity = '1';
  }

  const frameCount = staticSequence ? 1 : 240;
  // Compute image path depending on depth
  const prefix = '/images/herosection_1/';

  const currentFrame = index => {
    // ezgif-frame-001.webp
    const paddedIndex = index.toString().padStart(3, '0');
    return `${prefix}ezgif-frame-${paddedIndex}.webp`;
  };

  const images = [];

  const preloadImages = () => {
    for (let i = 1; i <= frameCount; i++) {
      images[i] = new Image();
      images[i].onerror = () => { console.error("Failed to load frame", i, currentFrame(i)) };
      images[i].src = currentFrame(i);
      images[i].onload = () => {
        if(i === 1) {
          updateImage(1);
        }
      };
    }
  };

  const updateImage = index => {
    if(!images[index]) return;

    // Fit image to canvas maintaining aspect ratio
    const img = images[index];
    if (!img.complete || img.naturalWidth === 0) return;

    const hRatio = canvas.width / img.width;
    const vRatio = canvas.height / img.height;
    const ratio = Math.min(hRatio, vRatio);
    const centerShift_x = (canvas.width - img.width * ratio) / 2;
    const centerShift_y = (canvas.height - img.height * ratio) / 2;  

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(img, 0, 0, img.width, img.height,
                      centerShift_x, centerShift_y, img.width * ratio, img.height * ratio);
  };

  const setCanvasSize = () => {
    canvas.width = canvas.parentElement.clientWidth || window.innerWidth;
    canvas.height = canvas.parentElement.clientHeight || Math.max(1, window.innerHeight - 80);
    // After resizing, update image dynamically if we have scroll data
    const scrollTop = html.scrollTop;
    let fallbackFrame = 1;
    if(section.offsetTop > 0 && !staticSequence) {
      const sectionScroll = scrollTop - section.offsetTop;
      let scrollFraction = sectionScroll / Math.max(1, section.offsetHeight - window.innerHeight);
      if (scrollFraction < 0) scrollFraction = 0;
      if (scrollFraction > 1) scrollFraction = 1;
      fallbackFrame = Math.min(frameCount, Math.floor(scrollFraction * frameCount) + 1);
    }
    // Only update if image is available, otherwise it will draw on load
    if (images[fallbackFrame] && images[fallbackFrame].complete) {
      updateImage(fallbackFrame);
    }
  };

  const html = document.documentElement;

  setCanvasSize();
  window.addEventListener('resize', setCanvasSize);

  // Defer the 240 animation frames until the visitor approaches this section.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        preloadImages();
      }
    }, { rootMargin: '600px' });
    observer.observe(section);
  } else {
    preloadImages();
  }

  if (staticSequence) return;
  let animationFrame = 0;
  let nextFrame = 1;
  window.addEventListener('scroll', () => {
    const scrollTop = html.scrollTop;

    // Check if section is in view
    const sectionTop = section.offsetTop;
    const sectionHeight = section.offsetHeight;
    const sectionBottom = sectionTop + sectionHeight;

    if (scrollTop + window.innerHeight < sectionTop || scrollTop > sectionBottom) {
      return; // out of view
    }

    const maxScrollObj = Math.max(1, sectionHeight - window.innerHeight);
    const scrollFraction = (scrollTop - sectionTop) / maxScrollObj;

    let frameIndex = Math.floor(scrollFraction * frameCount) + 1;
    if (frameIndex < 1) frameIndex = 1;
    if (frameIndex > frameCount) frameIndex = frameCount;

    nextFrame = frameIndex;
    if (!animationFrame) animationFrame = requestAnimationFrame(() => {
      updateImage(nextFrame);
      animationFrame = 0;
    });

    // Evaluate overlay text fading. Fade in between 20% and 80% scroll
    if(textOverlay) {
      if(scrollFraction > 0.1 && scrollFraction < 0.9) {
        textOverlay.style.opacity = 1;
      } else {
        textOverlay.style.opacity = 0;
      }
    }
  }, { passive: true });
}
let currentUser = null;

async function checkLoginStatus() {
  let loginSuccessAt = 0;
  if (window.location.pathname === '/menu.html') {
    try {
      loginSuccessAt = Number(sessionStorage.getItem('catharei-login-success'));
      sessionStorage.removeItem('catharei-login-success');
    } catch {}
  }
  try {
    const res = await fetch('/api/auth/me');
    const data = await res.json();
    if (data.loggedIn) {
      currentUser = data.user;
      if (loginSuccessAt > 0 && Date.now() - loginSuccessAt < 60000) {
        showToast(currentLang === 'ar' ? 'تم تسجيل الدخول بنجاح' : 'Logged in successfully', 'success', 6000);
      }
    }
  } catch (err) {
    console.error("Error checking login status:", err);
  }
}

function handleAccountClick() {
  const root = '/';

  if (currentUser) {
    if (currentUser.role === 'admin') {
      window.location.href = root + 'admin.html';
    } else {
      window.location.href = root + 'account.html';
    }
  } else {
    window.location.href = root + 'login.html';
  }
}
