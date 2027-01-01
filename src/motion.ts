import { animate, style, transition, trigger } from '@angular/animations';

export const sideMotion = trigger('sideMotion', [
  transition(':enter', [
    style({ transform: 'translateX(calc(100% + 5vw))' }),
    animate('300ms cubic-bezier(0,0,.2,1)', style({ transform: 'translateX(0)' }))
  ]),
  transition(':leave', [
    animate('200ms ease-in', style({ transform: 'translateX(calc(100% + 5vw))' }))
  ])
]);

export const dialogMotion = trigger('dialogMotion', [
  transition(':enter', [
    style({ opacity: 0, transform: 'scale(.85)' }),
    animate('150ms cubic-bezier(0,0,.2,1)', style({ opacity: 1, transform: 'scale(1)' }))
  ]),
  transition(':leave', [
    animate('100ms ease-in', style({ opacity: 0, transform: 'scale(.9)' }))
  ])
]);

export const fade = trigger('fade', [
  transition(':enter', [style({ opacity: 0 }), animate('250ms ease-out', style({ opacity: 1 }))]),
  transition(':leave', [animate('250ms ease-in', style({ opacity: 0 }))])
]);
