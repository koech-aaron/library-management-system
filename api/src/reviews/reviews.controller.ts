
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common';

import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('books/:bookId/reviews')
export class ReviewsController {
  constructor(private reviewsService: ReviewsService) {}

  @Get()
  findAll(@Param('bookId') bookId: string) {
    return this.reviewsService.findAll(bookId);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @Param('bookId') bookId: string,
    @Body() dto: CreateReviewDto,
    @Req() req: { user: { userId: string } },
  ) {
    return this.reviewsService.create(
      bookId,
      req.user.userId,
      dto,
    );
  }

  @Patch(':reviewId')
  @UseGuards(JwtAuthGuard)
  update(
    @Param('reviewId') reviewId: string,
    @Body() dto: UpdateReviewDto,
    @Req() req: { user: { userId: string } },
  ) {
    return this.reviewsService.update(
      reviewId,
      req.user.userId,
      dto,
    );
  }

  @Delete(':reviewId')
  @UseGuards(JwtAuthGuard)
  remove(
    @Param('reviewId') reviewId: string,
    @Req() req: { user: { userId: string } },
  ) {
    return this.reviewsService.remove(
      reviewId,
      req.user.userId,
    );
  }
}
