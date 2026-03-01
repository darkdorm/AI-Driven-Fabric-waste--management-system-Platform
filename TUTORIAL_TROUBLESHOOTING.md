# Tutorial System Troubleshooting Guide

## Issue: Tutorial Not Showing All 8 Steps

### Root Cause
The tutorial system now intelligently filters steps based on element visibility. If an element is hidden (e.g., the dress-models sidebar on mobile), that step is automatically skipped.

### Solution Implemented

#### 1. Dynamic Step Filtering
The TutorialProvider now filters steps in real-time:
```typescript
const filterVisibleSteps = () => {
  const visibleSteps = steps.filter(step => {
    // Always show welcome messages
    if (step.placement === 'center' || step.target === 'body') {
      return true;
    }
    
    // Check if element exists and is visible
    const target = document.querySelector(step.target as string);
    if (!target) return false;
    
    const style = window.getComputedStyle(target);
    return style.display !== 'none' && style.visibility !== 'hidden';
  });
  
  setFilteredSteps(visibleSteps);
};
```

#### 2. Increased Load Delay
Changed from 1000ms to 1500ms to ensure all elements are rendered:
```typescript
setTimeout(() => {
  setRun(true);
}, 1500); // Increased delay
```

#### 3. Enhanced Joyride Configuration
Added options for better step navigation:
```typescript
<Joyride
  scrollToFirstStep
  disableScrolling={false}
  spotlightClicks
  disableOverlayClose
  // ... other props
/>
```

### Expected Behavior

#### Desktop (≥1280px)
All 8 steps should show:
1. Welcome (Stella introduction)
2. Total Fabrics metric
3. Available Fabrics metric
4. Production Count metric
5. Dress Models sidebar ✅ (visible on desktop)
6. Fabric Inventory navigation
7. AI Recommendations navigation
8. Production Tracking navigation

#### Mobile (<1280px)
7 steps should show (step 5 skipped):
1. Welcome (Stella introduction)
2. Total Fabrics metric
3. Available Fabrics metric
4. Production Count metric
5. ~~Dress Models sidebar~~ ❌ (hidden on mobile)
6. Fabric Inventory navigation
7. AI Recommendations navigation
8. Production Tracking navigation

### Testing the Tutorial

#### Method 1: Clear localStorage
```javascript
// Open browser console (F12)
localStorage.removeItem('tutorial_dashboard_completed');
// Refresh page
```

#### Method 2: Use Help Button
1. Click the floating Help button (bottom-right)
2. Select "Restart Tutorial"
3. Tutorial begins from step 1

#### Method 3: New User
1. Create a new account
2. Log in
3. Tutorial starts automatically after 1.5 seconds

### Debugging Steps

#### Check if Elements Exist
```javascript
// Open browser console
console.log('Total Fabrics:', document.querySelector('[data-tour="total-fabrics"]'));
console.log('Available Fabrics:', document.querySelector('[data-tour="available-fabrics"]'));
console.log('Production Count:', document.querySelector('[data-tour="production-count"]'));
console.log('Dress Models:', document.querySelector('[data-tour="dress-models"]'));
console.log('Sidebar Inventory:', document.querySelector('[data-tour="sidebar-inventory"]'));
console.log('Sidebar AI:', document.querySelector('[data-tour="sidebar-ai"]'));
console.log('Sidebar Production:', document.querySelector('[data-tour="sidebar-production"]'));
```

#### Check Element Visibility
```javascript
// Check if dress-models is visible
const dressModels = document.querySelector('[data-tour="dress-models"]');
if (dressModels) {
  const style = window.getComputedStyle(dressModels);
  console.log('Display:', style.display);
  console.log('Visibility:', style.visibility);
}
```

#### Check Filtered Steps
```javascript
// The tutorial filters steps - check how many are active
// This is done automatically by the TutorialProvider
```

### Common Issues & Fixes

#### Issue: Tutorial Stops at Step 4
**Cause**: Step 5 (dress-models) element is hidden on mobile
**Fix**: This is expected behavior. The tutorial automatically skips hidden elements.

#### Issue: Tutorial Doesn't Start
**Cause**: Tutorial already completed
**Fix**: Clear localStorage or use Help button to restart

#### Issue: Steps Jump Around
**Cause**: Elements not fully loaded
**Fix**: Increased delay to 1500ms should fix this

#### Issue: Can't Click "Next"
**Cause**: Element not found
**Fix**: Tutorial now filters out missing elements automatically

### Data-Tour Attributes

Ensure these attributes are present in the code:

#### Dashboard (DashboardEnhanced.tsx)
```tsx
<div data-tour="dress-models">...</div>
<Card data-tour="total-fabrics">...</Card>
<Card data-tour="available-fabrics">...</Card>
<Card data-tour="production-count">...</Card>
```

#### MainLayout (MainLayout.tsx)
```tsx
<Link data-tour="sidebar-dashboard">...</Link>
<Link data-tour="sidebar-inventory">...</Link>
<Link data-tour="sidebar-customers">...</Link>
<Link data-tour="sidebar-ai">...</Link>
<Link data-tour="sidebar-production">...</Link>
<Link data-tour="sidebar-reports">...</Link>
```

### Verification Checklist

- [x] All data-tour attributes are correctly placed
- [x] Tutorial filters hidden elements automatically
- [x] Load delay increased to 1500ms
- [x] Joyride configured with scrollToFirstStep
- [x] Help button allows manual restart
- [x] Tutorial completion tracked in localStorage
- [x] First tutorial updates user profile

### Performance Considerations

The tutorial system:
- Filters steps every 500ms after mount
- Delays start by 1500ms to ensure DOM is ready
- Uses localStorage for completion tracking
- Updates database only for first tutorial (dashboard)

### Future Improvements

1. **Responsive Tutorial**: Show different steps based on screen size
2. **Progress Persistence**: Save current step in case of page refresh
3. **Skip Individual Steps**: Allow users to skip specific steps
4. **Tutorial Analytics**: Track which steps users skip most
5. **Custom Mascot**: Allow users to choose their guide character

---

## Quick Reference

### Reset Tutorial
```javascript
localStorage.removeItem('tutorial_dashboard_completed');
localStorage.removeItem('tutorial_inventory_completed');
localStorage.removeItem('tutorial_recommendations_completed');
localStorage.removeItem('tutorial_production_completed');
```

### Force Start Tutorial
```javascript
// Call the global restart function
window.restartTutorial_dashboard();
```

### Check Tutorial Status
```javascript
console.log('Dashboard:', localStorage.getItem('tutorial_dashboard_completed'));
console.log('Inventory:', localStorage.getItem('tutorial_inventory_completed'));
console.log('Recommendations:', localStorage.getItem('tutorial_recommendations_completed'));
console.log('Production:', localStorage.getItem('tutorial_production_completed'));
```

---

**Last Updated**: 2025-12-27  
**Status**: ✅ Fixed - Tutorial now intelligently skips hidden elements
