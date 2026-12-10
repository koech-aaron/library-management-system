
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async findAll(bookId: string) {
    const book = await this.prisma.book.findUnique({
      where: { id: bookId },
    });

    if (!book) {
      throw new NotFoundException('Book not found');
    }

    const reviews = await this.prisma.review.findMany({
      where: { bookId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const averageRating =
      reviews.length > 0
        ? reviews.reduce((sum, review) => sum + review.rating, 0) /
          reviews.length
        : 0;

    return {
      reviews,
      totalReviews: reviews.length,
      averageRating: Number(averageRating.toFixed(1)),
    };
  }

  async create(
    bookId: string,
    userId: string,
    dto: CreateReviewDto,
  ) {
    const book = await this.prisma.book.findUnique({
      where: { id: bookId },
    });

    if (!book) {
      throw new NotFoundException('Book not found');
    }

    try {
      return await this.prisma.review.create({
        data: {
          bookId,
          userId,
          rating: dto.rating,
          comment: dto.comment,
        },
        include: {
          user: {
            select: { id: true, name: true },
          },
        },
      });
    } catch (error) {
      if ((error as { code?: string }).code === 'P2002') {
        throw new ConflictException(
          'You have already reviewed this book',
        );
      }

      throw error;
    }
  }

  async update(
    reviewId: string,
    userId: string,
    dto: UpdateReviewDto,
  ) {
    const review = await this.prisma.review.findUnique({
      where: { id: reviewId },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (review.userId !== userId) {
      throw new ForbiddenException(
        'You can only edit your own reviews',
      );
    }

    if (dto.rating === undefined && dto.comment === undefined) {
      throw new BadRequestException(
        'Provide a rating or comment to update',
      );
    }

    return this.prisma.review.update({
      where: { id: reviewId },
      data: dto,
      include: {
        user: {
          select: { id: true, name: true },
        },
      },
    });
  }

  async remove(reviewId: string, userId: string) {
    const review = await this.prisma.review.findUnique({
      where: { id: reviewId },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (review.userId !== userId) {
      throw new ForbiddenException(
        'You can only delete your own reviews',
      );
    }

    return this.prisma.review.delete({
      where: { id: reviewId },
    });
  }
}
