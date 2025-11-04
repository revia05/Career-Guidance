/**
 * Image Configuration File
 * 
 * This file contains all image URLs used in the application.
 * To change any image, simply replace the URL with your desired image.
 * 
 * You can use:
 * 1. External URLs (like Unsplash)
 * 2. Local images (place in /assets/images/ folders)
 * 3. Any other image hosting service
 */

export const images = {
  // Hero and Welcome Screen Images
  hero: {
    welcomeBanner: "https://plus.unsplash.com/premium_photo-1682094473236-8f77cae590b3?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170",
  },

  // Authentication Screen Images
  auth: {
    loginBanner: "https://images.unsplash.com/photo-1517817748493-49ec54a32465?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjB3b3JraW5nfGVufDF8fHx8MTc2MjE4OTI1NHww&ixlib=rb-4.1.0&q=80&w=1080",
    signupBanner: "https://images.unsplash.com/photo-1501504905252-473c47e087f8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwbGFwdG9wfGVufDF8fHx8MTc2MjE4OTI1NHww&ixlib=rb-4.1.0&q=80&w=1080",
  },

  // Career Category Images
  careers: {
    technology: "https://images.unsplash.com/photo-1501504905252-473c47e087f8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwbGFwdG9wfGVufDF8fHx8MTc2MjE4OTI1NHww&ixlib=rb-4.1.0&q=80&w=1080",
    business: "https://images.unsplash.com/photo-1624555130296-e551faf8969b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaXZlcnNlJTIwdGVhbSUyMG1lZXRpbmd8ZW58MXx8fHwxNzYyMTIxOTg5fDA&ixlib=rb-4.1.0&q=80&w=1080",
    creative: "https://images.unsplash.com/photo-1705772533556-eb0ab36299f2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvZmZpY2UlMjBkZXNrJTIwd29ya3xlbnwxfHx8fDE3NjIxODkyNTN8MA&ixlib=rb-4.1.0&q=80&w=1080",
    professional: "https://images.unsplash.com/photo-1517817748493-49ec54a32465?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjB3b3JraW5nfGVufDF8fHx8MTc2MjE4OTI1NHww&ixlib=rb-4.1.0&q=80&w=1080",
    teamwork: "https://images.unsplash.com/photo-1624555130296-e551faf8969b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaXZlcnNlJTIwdGVhbSUyMG1lZXRpbmd8ZW58MXx8fHwxNzYyMTIxOTg5fDA&ixlib=rb-4.1.0&q=80&w=1080",
    healthcare: "https://images.unsplash.com/photo-1504813184591-01572f98c85f?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2071"
  },
};

/**
 * HOW TO CHANGE IMAGES:
 * 
 * 1. Find the image category above (hero, auth, careers)
 * 2. Replace the URL with your new image URL
 * 3. Save the file - changes will reflect immediately
 * 
 * Example:
 * welcomeBanner: "YOUR_NEW_IMAGE_URL_HERE"
 * 
 * OR use local images:
 * 1. Place your image in /assets/images/hero/ folder
 * 2. Import it at the top: import myImage from './hero/myimage.jpg'
 * 3. Use it: welcomeBanner: myImage
 */
