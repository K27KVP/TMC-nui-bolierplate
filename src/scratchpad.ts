import { A11yModule } from '@angular/cdk/a11y';
import { TextFieldModule } from '@angular/cdk/text-field';
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatInputModule } from '@angular/material/input';
import { Actions } from './actions';
import { Note } from './nui';
import { ScrollArea } from './scroll';

interface Task {
  text: string;
  done: boolean;
}

function parseTasks(value: string): Task[] {
  return value.split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => ({
    done: /^\[x\] /i.test(line),
    text: line.replace(/^\[[ x]\] /i, '').trim()
  })).filter(task => task.text);
}

@Component({
  standalone: true,
  selector: 'ui-checklist',
  templateUrl: './scratchpad.html',
  imports: [CommonModule, A11yModule, TextFieldModule, ReactiveFormsModule, MatButtonModule,
    MatCardModule, MatCheckboxModule, MatInputModule, Actions, ScrollArea]
})
export class Checklist {
  readonly title = new FormControl('', { nonNullable: true });
  readonly draft = new FormControl('', { nonNullable: true });
  tasks: Task[] = [];
  private hadTasks = false;
  @Input() pending = false;
  @Output() save = new EventEmitter<Note>();
  @Output() dismiss = new EventEmitter<void>();

  @Input() set note(note: Note) {
    this.title.setValue(note.title);
    this.tasks = parseTasks(note.text);
    this.hadTasks = !!this.tasks.length;
    this.draft.reset();
  }

  get completed() { return this.tasks.filter(task => task.done).length; }

  get text() {
    return [...this.tasks, ...parseTasks(this.draft.value)]
      .map(task => (task.done ? '[x] ' : '[ ] ') + task.text).join('\n');
  }

  get canSave() {
    const text = this.text;
    return !this.pending && (this.hadTasks || !!text) && text.length <= 8000;
  }

  onKey(event: KeyboardEvent, field: HTMLTextAreaElement, list: HTMLElement) {
    if (event.key === 'ArrowDown' && field.selectionEnd === field.value.length && this.tasks.length) {
      event.preventDefault();
      list.querySelector<HTMLInputElement>('input[type=checkbox]')?.focus();
    }
    if (event.key === 'Enter' && !event.ctrlKey && !event.isComposing && !event.shiftKey) {
      this.add(event, field, list);
    }
  }

  navigate(event: KeyboardEvent, index: number, list: HTMLElement) {
    if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
    const rows = list.querySelectorAll<HTMLInputElement>('input[type=checkbox]');
    const next = index + (event.key === 'ArrowDown' ? 1 : -1);
    event.preventDefault();
    if (next < 0) list.parentElement?.querySelector('textarea')?.focus();
    else rows[next]?.focus();
  }

  add(event: Event, field: HTMLTextAreaElement, list: HTMLElement) {
    event.preventDefault();
    if (this.pending || this.text.length > 8000) return;
    const added = parseTasks(this.draft.value);
    if (!added.length) return;
    this.tasks.push(...added);
    this.draft.reset();
    field.focus();
    requestAnimationFrame(() => list.scrollTop = list.scrollHeight);
  }

  submit() {
    if (this.canSave) this.save.emit({ title: this.title.value.trim(), text: this.text });
  }
}
