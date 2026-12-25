/*
 * Outlets shown on the website (map, cards, menu tabs).
 *
 * phones: [['Name shown (optional)', '10-digit mobile']]. The Call and WhatsApp buttons use the first number.
 * id must match the outlet ID in Babulal POS, so the live menu finds the right outlet.
 * lat / lng only place the pin on the drawn trail map (town level); Directions open Google Maps.
 * q is the name Google Maps knows the outlet by; dir (optional) is an exact Google Maps link.
 */
window.BABULAL_OUTLETS = [
  {id:'WARORA', name:'Warora', kind:'Main branch · since 1968', address:'Gandhi Chowk, Warora 442907',
    phones:[['Ashish', '8446446027'], ['Niraj', '9175020368'], ['Makrand', '9028173111']], fssai:'11522060000345',
    q:'Babulal Ice cream - Since 1968 | Warora', lat:20.2289, lng:79.0007,
    embed:'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3743.7224944720856!2d79.000849174094!3d20.228849514773618!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bd316315b609b85%3A0x715ff6c7a0ca4d21!2sBabulal%20Ice%20cream%20-%20Since%201968%20%7C%20Warora!5e0!3m2!1sen!2sus!4v1774105898276!5m2!1sen!2sus'},
  {id:'NAGPUR', name:'Nagpur', kind:'Franchise', address:'Opp. Shri Ganesh Sagar Restaurant, Coffee House Square, Dharampeth, Nagpur 440010',
    phones:[['Junaid Ansari', '8208185013']], fssai:'21526078004186', apps:true,
    q:'Babulal Ice cream – Since 1968 | Nagpur', lat:21.1458, lng:79.0882},
  {id:'WARDHA', name:'Wardha', kind:'Franchise', address:'Beside Dr. Mahajan (Jangale), near Bank of Baroda, Indira Market Road, Wardha 442001',
    phones:[['Ashish Katore', '9823972286']], fssai:'21526057001376',
    q:'Babulal Ice cream - Since 1968 | Wardha', lat:20.7453, lng:78.6022,
    embed:'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3731.25567526541!2d78.59517907410915!3d20.74042869762159!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bd47f0eef1b75f7%3A0x21bf828572b9c6b5!2sBabulal%20Ice%20cream%20-%20Since%201968%20%7C%20Wardha!5e0!3m2!1sen!2sin!4v1774105243366!5m2!1sen!2sin'},
  {id:'CHANDRAPUR', name:'Chandrapur', kind:'Franchise', address:'Dhanraj Plaza, Main Road near Azad Garden, Bazar Ward, Chandrapur 442402',
    phones:[['Bunty Dagli', '9503720295']], fssai:'21526060001358',
    q:'Babulal Ice cream - Since 1968 | Chandrapur', lat:19.9615, lng:79.2961,
    embed:'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3750.374305737638!2d79.29335067408584!3d19.95075492393173!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bd2d5bb0266e307%3A0xf9294b17b6940399!2sBabulal%20Ice%20cream%20-%20Since%201968%20%7C%20Chandrapur!5e0!3m2!1sen!2sin!4v1774105162566!5m2!1sen!2sin'},
  {id:'WANI', name:'Wani', kind:'Franchise', address:'Jata Shankar Chowk, near Punjab National Bank, Wani 445304',
    phones:[['Poonam Chordiya', '9021670765']], fssai:'21526053001452',
    q:'Babulal Ice cream - Since 1968 | Wani', lat:20.0559, lng:78.9536},
  {id:'YAVATMAL', name:'Yavatmal', kind:'Franchise', address:'Near Lokmat Office, Gandhi Chowk, Yavatmal 445001',
    phones:[['Naman Bothra', '8275057257']], fssai:'21526053007337',
    q:'Babulal Ice cream - Since 1968 | Yavatmal', lat:20.3888, lng:78.1204},
  {id:'PANDARKAWDA', name:'Pandharkawada', kind:'Franchise', address:'Plot No. 68, Sheet No. 10, opposite Gopal Krushna Mandir, Pandharkawada 445302',
    phones:[['Harsh Mutha', '9225090345']], fssai:'21526053008773',
    q:'Babulal Ice cream, Plot No. 68, opposite Gopal Krushna Mandir, Pandharkawada 445302', dir:'https://maps.app.goo.gl/HabFFfXhy1siqt318', lat:20.0177, lng:78.5280}
];
