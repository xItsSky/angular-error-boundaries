import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Notice } from './notice';

@Component({
  imports: [Notice, RouterLink],
  templateUrl: './notice-page.html',
})
export class NoticePage {}
